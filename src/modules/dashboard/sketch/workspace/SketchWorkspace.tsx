"use client";
import { useSyncExternalStore, useRef, useEffect, useState } from "react";
import {
  applyTextPropertyPreview,
  withTextPropertyPreview,
} from "@/modules/dashboard/sketch/application/interactions/text/textEditSession";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import SketchLayers from "./layers/SketchLayers";
import SketchCanvas from "./canvas/render/SketchCanvas";
import SketchSettings from "@/modules/dashboard/sketch/workspace/canvasRight/settings/SketchSettings";
import SketchColorPalette from "./canvasRight/SketchColorPaletter";
import { COLORS } from "@/constants/constants";
import type {
  SketchDocument,
  Point,
  Rect,
} from "@/modules/dashboard/sketch/domain/documents";
import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
// TEMPORARY 39-B-2 bridge: finish-error cleanup (removable with the router).
import { runFinishWithCleanup } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import { getSelectionGeometryBounds } from "../domain/transform";
import {
  isGeometryBoundsSupported,
  resolveSketchGeometryBounds,
} from "../domain/transform/sketchBoundsResolver";
import type { ResizeHandle } from "@/modules/dashboard/sketch/application/interactions/resize/resizeHandle";
import {
  createCornerResizePointerController,
  type ResizePointerModifiers,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import { resolveHistoryShortcut } from "./history/historyShortcuts";
import { createMarqueePointerController } from "@/modules/dashboard/sketch/application/interactions/marquee/marqueePointer";
import { completeMarqueeSelection } from "@/modules/dashboard/sketch/application/interactions/marquee/completeMarqueeSelection";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import {
  createMoveSelectionPointerController,
  resolveMoveSelectionIds,
} from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";
import {
  getNextSelectionTransformMode,
  type SelectionTransformMode,
} from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import { createRotationPointerController } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPointer";
import { calculateRotation } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationGeometry";
import { createShapeDrawPointerController } from "@/modules/dashboard/sketch/application/interactions/draw/shapeDrawPointer";
import {
  CLICK_DRAG_THRESHOLD_CSS_PX,
  createShapeDrawToolRegistry,
  getShapeClickSize,
} from "@/modules/dashboard/sketch/tools/shapeDrawTools";
import { textTool } from "@/modules/dashboard/sketch/tools/text/definition";
import {
  anchorTextDraft,
  applyTextInput,
  createParagraphDraft,
  createTextDraft,
  createTextFrameTool,
  resolveTextCreate,
  resolveTextEditCommit,
} from "@/modules/dashboard/sketch/application/interactions/text/textEditing";
import {
  getParagraphFrame,
  getTextMetricsVersion,
  layoutText,
  subscribeTextMetrics,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type { TextRange } from "@/modules/dashboard/sketch/domain/text/charFills";
import type { TextOverflowFrame } from "./canvas/render/SketchCanvas";

/** Fallback when the canvas cannot report the zoom (1 unit = 1 CSS px). */
function clickThresholdInDocumentUnits(documentUnitsPerCssPixel?: number) {
  const units =
    documentUnitsPerCssPixel !== undefined &&
    Number.isFinite(documentUnitsPerCssPixel) &&
    documentUnitsPerCssPixel > 0
      ? documentUnitsPerCssPixel
      : 1;
  return { units, threshold: CLICK_DRAG_THRESHOLD_CSS_PX * units };
}

export type SketchTransformPreview = {
  document: SketchDocument;

  // Positive = counterclockwise.
  // This is relative to the start of the current drag.
  rotationDeltaDegrees: number;
};

interface SketchWorkspaceProps {
  session: SketchSession;
  onPreviewChange?: (preview: SketchTransformPreview | null) => void;
}

const SketchWorkspace = ({
  session,
  onPreviewChange,
}: SketchWorkspaceProps) => {
  // ---------------------------------------------------------------------------
  // Store subscriptions
  // ---------------------------------------------------------------------------
  const viewport = useSyncExternalStore(
    session.viewportStore.subscribe,
    session.viewportStore.getState,
    session.viewportStore.getState,
  );
  const document = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument(),
    () => session.documentStore.getState().getDocument(),
  );
  const selectedIds = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().selectedIds,
    () => session.editorStore.getState().selectedIds,
  );
  const activeToolId = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().activeToolId,
    () => "select",
  );

  // ---------------------------------------------------------------------------
  // Controllers
  // ---------------------------------------------------------------------------
  const [resizeController] = useState(createCornerResizePointerController);
  const [marqueeController] = useState(createMarqueePointerController);
  const [moveController] = useState(createMoveSelectionPointerController);
  const [rotateController] = useState(createRotationPointerController);
  const [drawController] = useState(createShapeDrawPointerController);
  const [drawToolRegistry] = useState(() => createShapeDrawToolRegistry());

  // ---------------------------------------------------------------------------
  // Local UI state
  // ---------------------------------------------------------------------------
  const [previewDocument, setPreviewDocument] = useState<SketchDocument | null>(
    null,
  );
  // Stage 40-E: panel font family / size preview (render only, no History).
  const textPreview = useSyncExternalStore(
    session.textPreview.subscribe,
    session.textPreview.get,
    () => null,
  );
  const renderDocument = withTextPropertyPreview(
    previewDocument ?? document,
    textPreview,
  );

  const [marqueeBounds, setMarqueeBounds] = useState<Rect | null>(null);

  // Stage 40-D: the text being edited lives in the session edit state
  // (never in the document until the session commits as one change).
  const textEdit = useSyncExternalStore(
    session.textEdit.subscribe,
    session.textEdit.getSnapshot,
    () => null,
  );
  const textDraft = textEdit
    ? applyTextPropertyPreview(textEdit.draft, textPreview)
    : null;
  // Artistic anchor of a NEW text (click point), kept while typing.
  const textAnchorRef = useRef<Point | null>(null);
  // Text tool press in progress (owned "draw" gesture).
  const textCreateRef = useRef<{
    pointerId: number;
    start: Point;
    unitsPerCssPixel: number;
  } | null>(null);
  const [textFramePreview, setTextFramePreview] = useState<Rect | null>(null);
  const [textFrameTool] = useState(() => createTextFrameTool(textTool));
  // Selection bounds of text depend on real font metrics (font loading).
  useSyncExternalStore(subscribeTextMetrics, getTextMetricsVersion, () => 0);
  const [transformMode, setTransformMode] =
    useState<SelectionTransformMode>("resize");

  // ---------------------------------------------------------------------------
  // Pointer interaction refs
  // ---------------------------------------------------------------------------
  const marqueePointerRef = useRef<{
    pointerId: number;
    shiftKey: boolean;
  } | null>(null);

  const movePointerRef = useRef<{
    pointerId: number;
    clickedId: string;
    selectedIdsBeforePointerDown: string[];
  } | null>(null);

  const rotatePointerRef = useRef<{
    pointerId: number;
    startPoint: Point;
    bounds: Rect;
    selectedIds: string[];
  } | null>(null);

  // ---------------------------------------------------------------------------
  // Derived selection bounds
  // ---------------------------------------------------------------------------
  const selectionBounds = (() => {
    // Stage 40-D: no transform handles while a text is being edited.
    if (selectedIds.length === 0 || textEdit) {
      return null;
    }

    const selectedItems = document.items.filter((item) =>
      selectedIds.includes(item.id),
    );

    if (selectedItems.length !== selectedIds.length) {
      return null;
    }

    // Stage 40-B: shapes + measurable Artistic text.
    if (
      selectedItems.some(
        (item) => !item.visible || !isGeometryBoundsSupported(item),
      )
    ) {
      return null;
    }
    return getSelectionGeometryBounds(
      renderDocument,
      selectedIds,
      resolveSketchGeometryBounds,
    );
  })();

  // Stage 40-D: overflowing Paragraph frames (edited or selected) get a UI
  // indicator; the hidden lines stay in the text (DesignNext does not draw
  // lines whose top is below the frame).
  const textOverflowFrames: TextOverflowFrame[] = (() => {
    const frames: TextOverflowFrame[] = [];
    const consider = (item: (typeof renderDocument.items)[number] | undefined) => {
      if (!item || item.type !== "text" || item.visible === false) return;
      const frame = getParagraphFrame(item);
      if (!frame || item.text.trim().length === 0) return;
      if (!layoutText(item).overflow) return;
      frames.push({
        id: item.id,
        transform: item.transform,
        width: frame.width,
        height: frame.height,
      });
    };
    if (textDraft) {
      consider(textDraft);
    } else {
      for (const id of selectedIds) {
        consider(renderDocument.items.find((item) => item.id === id));
      }
    }
    return frames;
  })();

  // ---------------------------------------------------------------------------
  // Selection handlers
  // ---------------------------------------------------------------------------
  const handleDocumentPointerDown = (point: Point, shiftKey: boolean) => {
    selectAtDocumentPoint(
      // Fresh: a text commit in the same press may have just changed it.
      session.documentStore.getState().getDocument(),
      point,
      session.editorStore.getState(),
      shiftKey,
    );
    setTransformMode("resize");
  };

  // ---------------------------------------------------------------------------
  // Resize handlers
  // ---------------------------------------------------------------------------
  const handleResizeStart = (
    handle: ResizeHandle,
    pointerId: number,
  ): boolean => {
    if (
      moveController.isActive() ||
      marqueeController.isActive() ||
      rotateController.isActive()
    ) {
      return false;
    }
    return resizeController.start(document, selectedIds, handle, pointerId);
  };

  const handleResizeMove = (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => {
    const preview = resizeController.preview(pointerId, point, modifiers);

    if (!preview) return;

    setPreviewDocument(preview);

    onPreviewChange?.({
      document: preview,
      rotationDeltaDegrees: 0,
    });
  };

  const handleResizeEnd = (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => {
    const change = runFinishWithCleanup(
      () => resizeController.finish(pointerId, point, modifiers),
      [
        () => resizeController.cancel(pointerId),
        () => setPreviewDocument(null),
        () => onPreviewChange?.(null),
      ],
    );
    setPreviewDocument(null);
    onPreviewChange?.(null);
    if (change) {
      session.documentStore.getState().applyChange(change);
    }
  };

  const handleResizeCancel = (pointerId: number) => {
    if (resizeController.cancel(pointerId)) {
      setPreviewDocument(null);
      onPreviewChange?.(null);
    }
  };

  // ---------------------------------------------------------------------------
  // Marquee handlers
  // ---------------------------------------------------------------------------
  const handleMarqueeStart = (
    point: Point,
    pointerId: number,
    shiftKey: boolean,
    altKey: boolean,
    documentUnitsPerCssPixel?: number,
  ): boolean => {
    if (
      resizeController.isActive() ||
      moveController.isActive() ||
      rotateController.isActive()
    ) {
      return false;
    }

    const started = marqueeController.start(
      // Fresh: a text commit in the same press may have just changed it.
      session.documentStore.getState().getDocument(),
      point,
      pointerId,
      shiftKey,
      altKey,
      // Stage 40-B: 4 CSS px at any zoom (was 4 document units).
      documentUnitsPerCssPixel !== undefined
        ? {
            dragThreshold: clickThresholdInDocumentUnits(
              documentUnitsPerCssPixel,
            ).threshold,
          }
        : {},
    );

    if (started) {
      marqueePointerRef.current = {
        pointerId,
        shiftKey,
      };
    }

    return started;
  };

  const handleMarqueeMove = (pointerId: number, point: Point) => {
    if (marqueePointerRef.current?.pointerId !== pointerId) {
      return;
    }

    setMarqueeBounds(marqueeController.move(pointerId, point));
  };

  const handleMarqueeEnd = (pointerId: number, point: Point) => {
    const active = marqueePointerRef.current;

    if (!active || active.pointerId !== pointerId) {
      return;
    }

    const result = runFinishWithCleanup(
      () => marqueeController.finish(pointerId, point),
      [
        () => marqueeController.cancel(pointerId),
        () => {
          marqueePointerRef.current = null;
        },
        () => setMarqueeBounds(null),
      ],
    );

    marqueePointerRef.current = null;
    setMarqueeBounds(null);

    completeMarqueeSelection(
      result,
      active.shiftKey,
      session.editorStore.getState(),
    );
    setTransformMode("resize");
  };

  const handleMarqueeCancel = (pointerId: number) => {
    if (!marqueeController.cancel(pointerId)) {
      return;
    }

    marqueePointerRef.current = null;
    setMarqueeBounds(null);
  };

  // ---------------------------------------------------------------------------
  // Move handlers
  // ---------------------------------------------------------------------------
  const handleMoveStart = (point: Point, pointerId: number, documentUnitsPerCssPixel?: number): boolean => {
    if (resizeController.isActive() || marqueeController.isActive()) {
      return false;
    }

    // Fresh: a text commit in the same press may have just changed it.
    const committed = session.documentStore.getState().getDocument();
    const hit = hitTestDocument(committed, point);

    if (!hit) return false;

    const editor = session.editorStore.getState();

    const ids = resolveMoveSelectionIds(hit.id, editor.selectedIds);

    const started = moveController.start(
      committed, ids, point, pointerId,
      clickThresholdInDocumentUnits(documentUnitsPerCssPixel).threshold,
    );

    if (!started) return false;

    movePointerRef.current = {
      pointerId,
      clickedId: hit.id,
      selectedIdsBeforePointerDown: [...editor.selectedIds],
    };

    // If a new object was clicked,
    // select it before dragging.
    if (!editor.selectedIds.includes(hit.id)) {
      editor.selectItems([hit.id], "replace");
    }

    return true;
  };

  const handleMoveMove = (pointerId: number, point: Point) => {
    const preview = moveController.preview(pointerId, point);

    if (preview) {
      setPreviewDocument(preview);
    }
  };

  const handleMoveEnd = (pointerId: number, point: Point) => {
    const active = movePointerRef.current;

    if (!active || active.pointerId !== pointerId) {
      return;
    }

    const result = runFinishWithCleanup(
      () => moveController.finish(pointerId, point),
      [
        () => moveController.cancel(pointerId),
        () => {
          movePointerRef.current = null;
        },
        () => setPreviewDocument(null),
      ],
    );

    movePointerRef.current = null;
    setPreviewDocument(null);

    if (!result) return;

    if (result.didDrag) {
      // Drag does not toggle Resize / Rotate.
      if (result.change) {
        session.documentStore.getState().applyChange(result.change);
      }
      return;
    }

    // PointerUp without movement = click.
    setTransformMode((currentMode) =>
      getNextSelectionTransformMode({
        currentMode,
        selectedIdsBeforePointerDown: active.selectedIdsBeforePointerDown,
        clickedId: active.clickedId,
        shiftKey: false,
        didDrag: false,
      }),
    );

    const wasAlreadySelected = active.selectedIdsBeforePointerDown.includes(
      active.clickedId,
    );

    if (!wasAlreadySelected) {
      session.editorStore.getState().selectItems([active.clickedId], "replace");
    }
  };

  const handleMoveCancel = (pointerId: number) => {
    if (moveController.cancel(pointerId)) {
      movePointerRef.current = null;
      setPreviewDocument(null);
    }
  };

  // ---------------------------------------------------------------------------
  // Rotate handlers
  // ---------------------------------------------------------------------------
  const handleRotateStart = (point: Point, pointerId: number): boolean => {
    if (
      transformMode !== "rotate" ||
      resizeController.isActive() ||
      moveController.isActive() ||
      marqueeController.isActive()
    ) {
      return false;
    }

    const started = rotateController.start(
      document,
      selectedIds,
      point,
      pointerId,
    );

    if (!started) return false;

    rotatePointerRef.current = null;

    if (selectedIds.length > 1) {
      const bounds = getSelectionGeometryBounds(
        document,
        selectedIds,
        resolveSketchGeometryBounds,
      );

      if (bounds) {
        rotatePointerRef.current = {
          pointerId,
          startPoint: { ...point },
          bounds: { ...bounds },
          selectedIds: [...selectedIds],
        };
      }
    }

    return true;
  };

  const handleRotateMove = (pointerId: number, point: Point) => {
    const preview = rotateController.preview(pointerId, point);

    if (!preview) return;

    setPreviewDocument(preview);

    const drag = rotatePointerRef.current;

    const svgDelta =
      drag?.pointerId === pointerId
        ? (calculateRotation(drag.bounds, drag.startPoint, point)
            ?.angleDegrees ?? 0)
        : 0;

    onPreviewChange?.({
      document: preview,
      rotationDeltaDegrees: -svgDelta,
    });
  };

  const handleRotateEnd = (pointerId: number, point: Point) => {
    if (!rotateController.isActive()) return;

    const drag = rotatePointerRef.current;

    const delta =
      drag?.pointerId === pointerId
        ? calculateRotation(drag.bounds, drag.startPoint, point)?.angleDegrees
        : undefined;

    const change = runFinishWithCleanup(
      () => rotateController.finish(pointerId, point),
      [
        () => rotateController.cancel(pointerId),
        () => {
          rotatePointerRef.current = null;
        },
        () => setPreviewDocument(null),
        () => onPreviewChange?.(null),
      ],
    );

    rotatePointerRef.current = null;

    setPreviewDocument(null);
    onPreviewChange?.(null);

    if (!change) return;

    if (drag?.pointerId === pointerId) {
      rotatePointerRef.current = null;
    }

    if (!change) return;

    setPreviewDocument(null);

    const before = session.documentStore.getState().getDocument();

    session.documentStore.getState().applyChange(change);

    const after = session.documentStore.getState().getDocument();

    if (drag && delta !== undefined && delta !== null) {
      session.rotationState.recordRotation(
        before,
        after,
        drag.selectedIds,
        -delta,
      );
    }
  };

  const handleRotateCancel = (pointerId: number) => {
    if (rotateController.cancel(pointerId)) {
      setPreviewDocument(null);
      rotatePointerRef.current = null;
      onPreviewChange?.(null);
    }
  };
  // ---------------------------------------------------------------------------
  // Draw handlers
  // ---------------------------------------------------------------------------

  useEffect(() => {
    return () => {
      drawController.cancel();
    };
  }, [drawController]);
  const handleDrawStart = (
    point: Point,
    pointerId: number,
    documentUnitsPerCssPixel?: number,
  ): boolean => {
    // Shape-draw tools only (registry); hand/text/select never reach here via router.

    if (
      resizeController.isActive() ||
      moveController.isActive() ||
      marqueeController.isActive() ||
      rotateController.isActive()
    ) {
      return false;
    }

    const tool = drawToolRegistry.get(activeToolId);

    if (!tool || tool.kind !== "create-item") {
      return false;
    }

    // Stage 40-B: click (< 4 CSS px) = DesignNext default size at this zoom.
    const { units, threshold } =
      clickThresholdInDocumentUnits(documentUnitsPerCssPixel);

    const started = drawController.start(
      document,
      tool,
      point,
      pointerId,
      crypto.randomUUID(),
      {
        dragThreshold: threshold,
        clickSize: getShapeClickSize(tool.id, units),
      },
    );

    if (!started) return false;

    // Stage 40-C: the previous selection is NOT touched while drawing. It is
    // replaced only by a successful commit (handleDrawEnd), so Escape,
    // PointerCancel, unexpected LostPointerCapture, a tool change (existing
    // owner cancellation) or a degenerate drag leave it exactly as it was.
    // Nothing to snapshot or restore, so no stale gesture can alter it.
    return true;
  };

  const handleDrawMove = (pointerId: number, point: Point) => {
    const preview = drawController.preview(pointerId, point);

    if (textCreateRef.current?.pointerId === pointerId) {
      // Text tool: only the would-be Paragraph frame is previewed.
      const create = textCreateRef.current;
      const decision = resolveTextCreate(create.start, point, create.unitsPerCssPixel);
      setTextFramePreview(decision.kind === "paragraph" ? decision.rect : null);
      return;
    }

    if (preview) {
      setPreviewDocument(preview);
    }
  };

  const handleDrawEnd = (pointerId: number, point: Point) => {
    if (textCreateRef.current?.pointerId === pointerId) {
      finishTextCreate(pointerId, point);
      return;
    }

    const result = runFinishWithCleanup(
      () => drawController.finish(pointerId, point),
      [
        () => drawController.cancel(pointerId),
        () => setPreviewDocument(null),
      ],
    );

    // Preview is never committed directly.
    setPreviewDocument(null);

    if (!result) return;

    session.documentStore.getState().applyChange(result.change);

    // Only the new shape is selected; the previous selection ends here.
    session.editorStore.getState().selectItems([result.itemId], "replace");
    setTransformMode("resize");
    // After a successful draw, return to Select (Stage 40).
    session.editorStore.getState().setActiveTool("select");
  };

  const handleDrawCancel = (pointerId: number) => {
    if (textCreateRef.current?.pointerId === pointerId) {
      // Escape / pointercancel / tool change: no text, selection untouched.
      textCreateRef.current = null;
      setTextFramePreview(null);
    }

    if (!drawController.cancel(pointerId)) {
      return;
    }

    setPreviewDocument(null);
  };

  // ---------------------------------------------------------------------------
  // Text handlers (Stage 40-B Artistic, Stage 40-D Paragraph + editing)
  // ---------------------------------------------------------------------------

  /**
   * Ends the edit session and commits it as ONE change (add / update /
   * remove; nothing for empty new text or an unchanged item). The text tool
   * stays active (DesignNext); the committed text becomes the selection.
   */
  const commitTextDraft = () => {
    const snapshot = session.textEdit.end();
    textAnchorRef.current = null;

    if (!snapshot) return;

    const commit = resolveTextEditCommit(
      snapshot,
      session.documentStore.getState().getDocument(),
    );

    if (commit) {
      session.documentStore.getState().applyChange(commit.change);
    }

    if (commit?.kind === "remove") {
      session.editorStore.getState().clearSelection();
    } else if (commit || snapshot.baseId !== null) {
      session.editorStore
        .getState()
        .selectItems([snapshot.baseId ?? snapshot.draft.id], "replace");
    }
    setTransformMode("resize");
  };

  const gestureBusy = () =>
    resizeController.isActive() ||
    moveController.isActive() ||
    marqueeController.isActive() ||
    rotateController.isActive() ||
    drawController.isActive();

  /** New text session (Artistic at a point, or Paragraph frame). */
  const beginNewText = (
    decision: ReturnType<typeof resolveTextCreate>,
  ): boolean => {
    if (session.textEdit.getSnapshot()) commitTextDraft();

    const id = crypto.randomUUID();
    let draft =
      decision.kind === "paragraph"
        ? createParagraphDraft(textTool, id, decision.rect)
        : createTextDraft(textTool, id, decision.point);

    if (!draft) return false;

    if (decision.kind === "artistic") {
      draft = anchorTextDraft(draft, decision.point, layoutText(draft));
      textAnchorRef.current = { ...decision.point };
    } else {
      textAnchorRef.current = null;
    }

    session.editorStore.getState().clearSelection();
    setTransformMode("resize");
    return session.textEdit.begin(draft, null);
  };

  /** Stage 40-B entry point (kept): Artistic text at a click point. */
  const handleTextPlace = (point: Point): boolean => {
    if (gestureBusy()) return false;
    return beginNewText({ kind: "artistic", point });
  };

  /**
   * Edit an existing (visible) text item under the point: text tool press or
   * Select-tool double click (DesignNext enterTextEdit).
   */
  const handleTextEditAt = (point: Point): boolean => {
    if (gestureBusy()) return false;

    const committed = session.documentStore.getState().getDocument();
    const hit = hitTestDocument(committed, point);
    const item = hit
      ? committed.items.find((candidate) => candidate.id === hit.id)
      : undefined;

    if (!item || item.type !== "text" || item.visible === false) return false;

    if (session.textEdit.isEditing(item.id)) return true;
    if (session.textEdit.getSnapshot()) commitTextDraft();

    textAnchorRef.current = null;
    session.editorStore.getState().selectItems([item.id], "replace");
    setTransformMode("resize");
    return session.textEdit.begin({ ...item }, item.id);
  };

  /** Text tool press on empty space: owned "draw" gesture. */
  const handleTextCreateStart = (
    point: Point,
    pointerId: number,
    documentUnitsPerCssPixel?: number,
  ): boolean => {
    if (gestureBusy()) return false;

    const { units } = clickThresholdInDocumentUnits(documentUnitsPerCssPixel);

    const started = drawController.start(
      session.documentStore.getState().getDocument(),
      textFrameTool,
      point,
      pointerId,
      crypto.randomUUID(),
      { dragThreshold: CLICK_DRAG_THRESHOLD_CSS_PX * units, clickSize: null },
    );

    if (!started) return false;

    textCreateRef.current = { pointerId, start: { ...point }, unitsPerCssPixel: units };
    setTextFramePreview(null);
    return true;
  };

  function finishTextCreate(pointerId: number, point: Point) {
    const create = textCreateRef.current;
    textCreateRef.current = null;
    setTextFramePreview(null);
    // The controller's item is never committed (frame preview only).
    drawController.cancel(pointerId);

    if (!create) return;

    beginNewText(resolveTextCreate(create.start, point, create.unitsPerCssPixel));
  }

  const handleTextDraftChange = (text: string) => {
    const current = session.textEdit.getSnapshot();

    if (!current) return;

    let next = applyTextInput(current.draft, text);
    const anchor = textAnchorRef.current;

    // New Artistic text keeps its click point as anchor while typing.
    if (anchor && current.baseId === null && !getParagraphFrame(next)) {
      next = anchorTextDraft(next, anchor, layoutText(next));
    }

    session.textEdit.update(next);
  };

  const handleTextSelectionChange = (range: TextRange | null) => {
    session.textEdit.setRange(range);
  };

  // Leaving edit mode: tool change (DesignNext setTool -> exitTextEdit).
  const latestCommitTextDraftRef = useRef(commitTextDraft);
  useEffect(() => {
    latestCommitTextDraftRef.current = commitTextDraft;
  });

  const previousToolRef = useRef(activeToolId);
  useEffect(() => {
    if (previousToolRef.current !== activeToolId) {
      previousToolRef.current = activeToolId;
      latestCommitTextDraftRef.current();
    }
  }, [activeToolId]);

  // Selection moved to another item (layers panel, etc.) -> exit edit mode
  // (DesignNext setSelection exits edit when the id changes). An edited
  // existing item that disappears (undo / delete) ends the session unsaved.
  useEffect(() => {
    const unsubscribeSelection = session.editorStore.subscribe(
      (state, previous) => {
        if (state.selectedIds === previous.selectedIds) return;
        const edit = session.textEdit.getSnapshot();
        if (!edit) return;
        const ids = state.selectedIds;
        if (ids.length === 0 || (ids.length === 1 && ids[0] === edit.draft.id)) {
          return;
        }
        latestCommitTextDraftRef.current();
      },
    );
    const unsubscribeDocument = session.documentStore.subscribe(() => {
      const edit = session.textEdit.getSnapshot();
      if (!edit || edit.baseId === null) return;
      const exists = session.documentStore
        .getState()
        .getDocument()
        .items.some((item) => item.id === edit.baseId && item.visible !== false);
      if (!exists) {
        session.textEdit.end();
        textAnchorRef.current = null;
      }
    });
    return () => {
      unsubscribeSelection();
      unsubscribeDocument();
    };
  }, [session]);

  // Unmount: an open edit is committed, never lost silently.
  useEffect(() => {
    return () => {
      latestCommitTextDraftRef.current();
    };
  }, []);

  // DesignNext (designs-keyboard.js 145-150): Escape with the text tool and
  // no open editor returns to Select. The editor handles its own Escape.
  useEffect(() => {
    if (activeToolId !== "text") return;

    const handleTextToolEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || session.textEdit.getSnapshot()) return;

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest('input, textarea, select, [role="textbox"]'))
      ) {
        return;
      }

      session.editorStore.getState().setActiveTool("select");
    };

    window.addEventListener("keydown", handleTextToolEscape);

    return () => {
      window.removeEventListener("keydown", handleTextToolEscape);
    };
  }, [activeToolId, session]);

  // ---------------------------------------------------------------------------
  // Keyboard effects (Escape cancel + undo/redo)
  // ---------------------------------------------------------------------------
  // 39-B-4: Escape gesture cancellation lives only in SketchCanvas's
  // central owner route (it calls the owner's onXCancel wrapper below).

  useEffect(() => {
    const handleHistoryKeyDown = (event: KeyboardEvent) => {
      // Do not interrupt an active resize drag.
      if (resizeController.isActive() || rotateController.isActive()) {
        return;
      }

      const target = event.target;

      // Keep native text editing shortcuts working.
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest(
            "input, textarea, select, " +
              '[contenteditable="true"], ' +
              '[contenteditable=""], ' +
              '[role="textbox"]',
          ))
      ) {
        return;
      }

      const action = resolveHistoryShortcut(event);

      if (!action) {
        return;
      }

      event.preventDefault();

      const documentState = session.documentStore.getState();

      if (action === "undo") {
        documentState.undo();
      } else {
        documentState.redo();
      }
    };

    window.addEventListener("keydown", handleHistoryKeyDown);

    return () => {
      window.removeEventListener("keydown", handleHistoryKeyDown);
    };
  }, [
    session,
    resizeController,
    marqueeController,
    moveController,
    rotateController,
  ]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <section
      dir="rtl"
      className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      {/* پنل تنظیمات - سمت راست */}
      <SketchColorPalette session={session} colors={COLORS} />
      <SketchSettings session={session} /> {/* </aside> */}
      {/* محیط طراحی - وسط */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <SketchCanvas
          viewport={viewport}
          onZoomAt={session.viewportStore.zoomAt}
          onCanvasSizeChange={session.updateCanvasSize}
          onPageOrientationChange={session.setPageOrientation}
          document={renderDocument}
          selectionBounds={selectionBounds}
          marqueeBounds={marqueeBounds}
          onDocumentPointerDown={handleDocumentPointerDown}
          onResizeStart={handleResizeStart}
          onResizeMove={handleResizeMove}
          onResizeEnd={handleResizeEnd}
          onResizeCancel={handleResizeCancel}
          onMarqueeStart={handleMarqueeStart}
          onMarqueeMove={handleMarqueeMove}
          onMarqueeEnd={handleMarqueeEnd}
          onMarqueeCancel={handleMarqueeCancel}
          onMoveStart={handleMoveStart}
          onMoveMove={handleMoveMove}
          onMoveEnd={handleMoveEnd}
          onMoveCancel={handleMoveCancel}
          transformMode={transformMode}
          onRotateStart={handleRotateStart}
          onRotateMove={handleRotateMove}
          onRotateEnd={handleRotateEnd}
          onRotateCancel={handleRotateCancel}
          activeToolId={activeToolId}
          onActiveToolChange={(toolId) =>
            session.editorStore.getState().setActiveTool(toolId)
          }
          onDrawStart={handleDrawStart}
          onDrawMove={handleDrawMove}
          onDrawEnd={handleDrawEnd}
          onDrawCancel={handleDrawCancel}
          onTextPlace={handleTextPlace}
          onTextCreateStart={handleTextCreateStart}
          onTextEditAt={handleTextEditAt}
          textDraft={textDraft}
          onTextDraftChange={handleTextDraftChange}
          onTextDraftCommit={commitTextDraft}
          onTextSelectionChange={handleTextSelectionChange}
          textFramePreview={textFramePreview}
          textOverflowFrames={textOverflowFrames}
        />
      </div>
      {/* پنل لایه‌ها - سمت چپ */}
      <SketchLayers session={session} />
    </section>
  );
};

export default SketchWorkspace;
