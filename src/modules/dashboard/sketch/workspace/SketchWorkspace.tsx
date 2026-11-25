"use client";
import {
  useSyncExternalStore,
  useCallback,
  useContext,
  useRef,
  useEffect,
  useLayoutEffect,
  useImperativeHandle,
  type Ref,
  useState,
} from "react";
import {
  applyTextPropertyPreview,
  withTextPropertyPreview,
} from "@/modules/dashboard/sketch/application/interactions/text/textEditSession";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import SketchLayers from "@/modules/dashboard/sketch/workspace/layers/SketchLayers";
import SketchCanvas, {
  type SketchCanvasHandle,
} from "@/modules/dashboard/sketch/workspace/canvas/render/SketchCanvas";
import { removeSketchItems } from "@/modules/dashboard/sketch/application/editor/removeSketchItems";
import SketchSettings from "@/modules/dashboard/sketch/workspace/canvasRight/settings/SketchSettings";
import SketchColorPalette from "@/modules/dashboard/sketch/workspace/canvasRight/SketchColorPaletter";
import { COLORS } from "@/constants/constants";
import type {
  SketchDocument,
  Point,
  Rect,
} from "@/modules/dashboard/sketch/domain/documents";
import {
  selectAtDocumentPoint,
  selectAllCanvasItems,
} from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
// TEMPORARY 39-B-2 bridge: finish-error cleanup (removable with the router).
import { runFinishWithCleanup } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform";
import { resolveSketchVisualBounds } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import {
  isGeometryBoundsSupported,
  resolveSketchGeometryBounds,
} from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import type { ResizeHandle } from "@/modules/dashboard/sketch/application/interactions/resize/resizeHandle";
import {
  createCornerResizePointerController,
  type ResizePointerModifiers,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import { resolveHistoryShortcut } from "@/modules/dashboard/sketch/workspace/history/historyShortcuts";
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
import { calculateRotationAroundPivot } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationGeometry";
import { getItemGeometryCenter } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";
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
  resolveInitialTextFontSize,
} from "@/modules/dashboard/sketch/application/interactions/text/textEditing";
import {
  getParagraphFrame,
  getTextMetricsVersion,
  layoutText,
  subscribeTextMetrics,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type { TextRange } from "@/modules/dashboard/sketch/domain/text/charFills";
import type { TextOverflowFrame } from "./canvas/render/SketchCanvas";
import Button from "st/components/Button";
import { IconClose } from "icons";
import Modal from "st/components/Modal/Modal";
import { Sheet } from "st/components/Modal/Sheet/Sheet";
import { LeftSheet } from "st/components/Modal/Sheet/LeftSheet";
import {
  isPanelInLayout,
  resolveWorkspaceLayoutMode,
  type WorkspaceLayoutMode,
  type WorkspacePanel,
} from "./layout/workspaceLayout";
import {
  getRenderableSelectionIds,
  // getOutermostGroupId,
} from "@/modules/dashboard/sketch/domain/groups/groupTree";
import {
  copySketchSelection,
  pasteSketchClipboard,
  duplicateSketchSelection,
} from "@/modules/dashboard/sketch/application/clipboard/clipboardActions";
import {
  TransformPreviewContext,
  type SketchTransformPreview,
} from "./transformPreview";
import { createPreviewFrameScheduler } from "./previewFrameScheduler";
import { pickAndImportSvg } from "@/modules/dashboard/sketch/commands/import-svg/importSvgIntoSession";
export type { SketchTransformPreview } from "./transformPreview";

const PANEL_TITLE: Record<WorkspacePanel, string> = {
  settings: "تنظیمات",
  palette: "پالت رنگ",
  layers: "لایه‌ها",
};

/** E-41-F-1: title + close button of a workspace drawer. */
const WorkspaceDrawerHeader = ({
  panel,
  onClose,
}: {
  panel: WorkspacePanel;
  onClose: () => void;
}) => (
  <div className="gap-8x p-8x border-border-subtle bg-surface-subtle flex shrink-0 flex-row items-center justify-between border-b">
    <span className="body-base text-font-default whitespace-nowrap">
      {PANEL_TITLE[panel]}
    </span>
    <Button
      color="ghost"
      size="sm"
      iconOnly
      icon={<IconClose width={20} height={20} />}
      aria-label={`بستن ${PANEL_TITLE[panel]}`}
      data-workspace-drawer-close={panel}
      onPress={onClose}
    />
  </div>
);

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

export interface SketchWorkspaceHandle {
  clearPage(): boolean;
}

interface SketchWorkspaceProps {
  ref?: Ref<SketchWorkspaceHandle>;
  session: SketchSession;
  onPreviewChange?: (preview: SketchTransformPreview | null) => void;
}

const SketchWorkspace = ({
  ref,
  session,
  onPreviewChange,
}: SketchWorkspaceProps) => {
  // ---------------------------------------------------------------------------
  // Store subscriptions
  // ---------------------------------------------------------------------------
  const previewStore = useContext(TransformPreviewContext);
  const publishTransformPreview = useCallback(
    (preview: SketchTransformPreview | null) => {
      previewStore?.set(preview);
      onPreviewChange?.(preview);
    },
    [previewStore, onPreviewChange],
  );
  const handleActiveToolChange = useCallback(
    (toolId: string) => {
      session.editorStore.getState().setActiveTool(toolId);
    },
    [session],
  );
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
  const [previewDocument, setPreviewDocumentState] =
    useState<SketchDocument | null>(null);
  const [openSvgConfirmOpen, setOpenSvgConfirmOpen] = useState(false);
  // T-150: Move / Resize / Rotate previews run once per animation frame with
  // the latest pointer position. Clearing the preview (every finish / cancel
  // / Escape / lost-capture path) first drops a pending frame, so no stale
  // preview can come back after the gesture ended.
  const [previewFrames] = useState(() => createPreviewFrameScheduler());
  useEffect(() => () => previewFrames.cancel(), [previewFrames]);
  const setPreviewDocument = (next: SketchDocument | null) => {
    if (next === null) previewFrames.cancel();
    setPreviewDocumentState(next);
    if (next === null) publishTransformPreview(null);
  };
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
  const canvasRef = useRef<SketchCanvasHandle>(null);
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
  useImperativeHandle(ref, () => ({
    clearPage: () =>
      removeSketchItems(session, "page", () => {
        canvasRef.current?.endGestureForClear();
        textAnchorRef.current = null;
        setPreviewDocument(null);
        setTransformMode("resize");
      }),
  }));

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
    pivot: Point;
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

    const effectiveIds = getRenderableSelectionIds(
      renderDocument.items,
      selectedIds,
    );

    if (effectiveIds.length === 0) {
      return null;
    }

    const selectedItems = renderDocument.items.filter((item) =>
      effectiveIds.includes(item.id),
    );

    if (
      selectedItems.some(
        (item) => !item.visible || !isGeometryBoundsSupported(item),
      )
    ) {
      return null;
    }

    return getSelectionGeometryBounds(
      renderDocument,
      effectiveIds,
      resolveSketchGeometryBounds,
    );
  })();

  // T-151: the rotation pivot is an independent overlay input; it is never
  // the center of the live preview bbox.
  // - Rotate drag: the pivot captured at rotate start (fixed).
  // - Single item: its true geometric center (rotation-invariant).
  // - Multi: shared pivot kept across rotations; during a Move / Resize
  //   preview it follows the moved geometry (recomputed, as after commit).
  const rotationPivot: Point | null = (() => {
    if (!selectionBounds) return null;

    if (rotateController.isActive()) {
      return rotateController.getPivot();
    }

    if (selectedIds.length === 1) {
      const item = renderDocument.items.find(
        (candidate) => candidate.id === selectedIds[0],
      );

      if (item?.type === "group") {
        return session.pivotState.getPivot(renderDocument, selectedIds);
      }

      return item ? getItemGeometryCenter(item) : null;
    }

    if (previewDocument) {
      return {
        x: selectionBounds.x + selectionBounds.width / 2,
        y: selectionBounds.y + selectionBounds.height / 2,
      };
    }

    return session.pivotState.getPivot(document, selectedIds);
  })();

  // Stage 40-D: overflowing Paragraph frames (edited or selected) get a UI
  // indicator; the hidden lines stay in the text (DesignNext does not draw
  // lines whose top is below the frame).
  const textOverflowFrames: TextOverflowFrame[] = (() => {
    const frames: TextOverflowFrame[] = [];
    const consider = (
      item: (typeof renderDocument.items)[number] | undefined,
    ) => {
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
  const handleDocumentPointerDown = (
    point: Point,
    shiftKey: boolean,
    // deepSelect = false,
  ) => {
    selectAtDocumentPoint(
      // Fresh: a text commit in the same press may have just changed it.
      session.documentStore.getState().getDocument(),
      point,
      session.editorStore.getState(),
      shiftKey,
      viewport.zoom,
      // deepSelect,
    );
    setTransformMode("resize");
  };

  // ---------------------------------------------------------------------------
  // Resize handlers
  // ---------------------------------------------------------------------------
  const handleResizeStart = (
    handle: ResizeHandle,
    pointerId: number,
    point?: Point,
    screenScale = viewport.zoom,
  ): boolean => {
    if (
      moveController.isActive() ||
      marqueeController.isActive() ||
      rotateController.isActive()
    ) {
      return false;
    }
    return resizeController.start(
      document,
      selectedIds,
      handle,
      pointerId,
      (item) => resolveSketchVisualBounds(item, { zoom: screenScale }),
      point,
      0.5 / screenScale,
    );
  };

  const handleResizeMove = (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => {
    previewFrames.schedule(() => {
      const preview = resizeController.preview(pointerId, point, modifiers);

      if (!preview) return;

      setPreviewDocument(preview);

      publishTransformPreview({
        document: preview,
        rotationDeltaDegrees: 0,
      });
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
        () => publishTransformPreview(null),
      ],
    );
    setPreviewDocument(null);
    publishTransformPreview(null);
    if (change) {
      session.documentStore.getState().applyChange(change);
    }
  };

  const handleResizeCancel = (pointerId: number) => {
    if (resizeController.cancel(pointerId)) {
      setPreviewDocument(null);
      publishTransformPreview(null);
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
            zoom: viewport.zoom,
          }
        : { zoom: viewport.zoom },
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
  const handleMoveStart = (
    point: Point,
    pointerId: number,
    documentUnitsPerCssPixel?: number,
  ): boolean => {
    if (resizeController.isActive() || marqueeController.isActive()) {
      return false;
    }

    // Fresh: a text commit in the same press may have just changed it.
    const committed = session.documentStore.getState().getDocument();
    const hit = hitTestDocument(committed, point, viewport.zoom);

    if (!hit) return false;

    const editor = session.editorStore.getState();

    // const clickedId = editor.selectedIds.includes(hit.id)
    //   ? hit.id
    //   : getOutermostGroupId(committed.items, hit.id);
    const clickedId = hit.id;
    const ids = resolveMoveSelectionIds(clickedId, editor.selectedIds);

    const started = moveController.start(
      committed,
      ids,
      point,
      pointerId,
      clickThresholdInDocumentUnits(documentUnitsPerCssPixel).threshold,
    );

    if (!started) return false;

    movePointerRef.current = {
      pointerId,
      clickedId,
      selectedIdsBeforePointerDown: [...editor.selectedIds],
    };

    // If a new object was clicked,
    // select it before dragging.
    if (!editor.selectedIds.includes(clickedId)) {
      editor.selectItems([clickedId], "replace");
    }

    return true;
  };

  const handleMoveMove = (pointerId: number, point: Point) => {
    previewFrames.schedule(() => {
      const preview = moveController.preview(pointerId, point);

      if (preview) {
        setPreviewDocument(preview);
        publishTransformPreview({ document: preview, rotationDeltaDegrees: 0 });
      }
    });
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

    // T-151: one pivot for drag, overlay and numeric rotation, captured once
    // here (document coordinates, GeometryBounds only — no outline).
    const pivot = session.pivotState.getPivot(document, selectedIds);

    if (!pivot) return false;

    const started = rotateController.start(
      document,
      selectedIds,
      point,
      pointerId,
      { pivotDoc: pivot },
    );

    if (!started) return false;

    rotatePointerRef.current = null;

    if (selectedIds.length > 1) {
      rotatePointerRef.current = {
        pointerId,
        startPoint: { ...point },
        pivot: { ...pivot },
        selectedIds: [...selectedIds],
      };
    }

    return true;
  };

  const handleRotateMove = (pointerId: number, point: Point) => {
    previewFrames.schedule(() => {
      const preview = rotateController.preview(pointerId, point);

      if (!preview) return;

      setPreviewDocument(preview);

      const drag = rotatePointerRef.current;

      const svgDelta =
        drag?.pointerId === pointerId
          ? (calculateRotationAroundPivot(drag.pivot, drag.startPoint, point)
              ?.angleDegrees ?? 0)
          : 0;

      publishTransformPreview({
        document: preview,
        rotationDeltaDegrees: -svgDelta,
      });
    });
  };

  const handleRotateEnd = (pointerId: number, point: Point) => {
    if (!rotateController.isActive()) return;

    const drag = rotatePointerRef.current;
    const pivot = rotateController.getPivot();
    const rotatedIds = drag?.selectedIds ?? [...selectedIds];

    const delta =
      drag?.pointerId === pointerId
        ? calculateRotationAroundPivot(drag.pivot, drag.startPoint, point)
            ?.angleDegrees
        : undefined;

    const change = runFinishWithCleanup(
      () => rotateController.finish(pointerId, point),
      [
        () => rotateController.cancel(pointerId),
        () => {
          rotatePointerRef.current = null;
        },
        () => setPreviewDocument(null),
        () => publishTransformPreview(null),
      ],
    );

    rotatePointerRef.current = null;

    setPreviewDocument(null);
    publishTransformPreview(null);

    if (!change) return;

    if (drag?.pointerId === pointerId) {
      rotatePointerRef.current = null;
    }

    if (!change) return;

    setPreviewDocument(null);

    const before = session.documentStore.getState().getDocument();

    session.documentStore.getState().applyChange(change);

    const after = session.documentStore.getState().getDocument();

    // T-151: the rotated result keeps the same pivot.
    if (pivot && after !== before) {
      session.pivotState.recordRotation(after, rotatedIds, pivot);
    }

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
      publishTransformPreview(null);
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
    const { units, threshold } = clickThresholdInDocumentUnits(
      documentUnitsPerCssPixel,
    );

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
      const decision = resolveTextCreate(
        create.start,
        point,
        create.unitsPerCssPixel,
      );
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
      [() => drawController.cancel(pointerId), () => setPreviewDocument(null)],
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
    draft = {
      ...draft,

      fontSize: resolveInitialTextFontSize(draft.fontSize, viewport.zoom),
    };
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
    const hit = hitTestDocument(committed, point, viewport.zoom);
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

    textCreateRef.current = {
      pointerId,
      start: { ...point },
      unitsPerCssPixel: units,
    };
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

    beginNewText(
      resolveTextCreate(create.start, point, create.unitsPerCssPixel),
    );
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
        if (
          ids.length === 0 ||
          (ids.length === 1 && ids[0] === edit.draft.id)
        ) {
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
        .items.some(
          (item) => item.id === edit.baseId && item.visible !== false,
        );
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
  // E-41-F-1 responsive layout
  // ---------------------------------------------------------------------------
  // The mode follows the workspace <section> width (ResizeObserver). Drawers
  // overlay the page (fixed), so they never change that width: no loop.
  // The canvas reports its size only once the first mode is known, so the
  // initial Fit uses the final layout.
  const sectionRef = useRef<HTMLElement>(null);
  const [layout, setLayout] = useState<{
    mode: WorkspaceLayoutMode;
    ready: boolean;
  }>({ mode: "desktop", ready: false });
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const measure = () => {
      const width = section.getBoundingClientRect().width;
      setLayout((previous) => {
        const mode =
          resolveWorkspaceLayoutMode(
            width,
            previous.ready ? previous.mode : null,
          ) ?? previous.mode;
        return previous.ready && mode === previous.mode
          ? previous
          : { mode, ready: true };
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  const layoutMode = layout.mode;
  const [openPanel, setOpenPanel] = useState<WorkspacePanel | null>(null);
  // A panel back in the layout closes its drawer (no surprise reopen);
  // adjusted during render on a mode change (no effect, no extra commit).
  const [drawerLayoutMode, setDrawerLayoutMode] = useState(layoutMode);
  if (drawerLayoutMode !== layoutMode) {
    setDrawerLayoutMode(layoutMode);
    if (openPanel && isPanelInLayout(openPanel, layoutMode)) {
      setOpenPanel(null);
    }
  }
  const drawerPanel =
    openPanel && !isPanelInLayout(openPanel, layoutMode) ? openPanel : null;
  const closeDrawer = () => setOpenPanel(null);
  const drawerOpenChange = (open: boolean) => {
    if (!open) closeDrawer();
  };
  const drawerPanels = (["settings", "palette", "layers"] as const).filter(
    (panel) => !isPanelInLayout(panel, layoutMode),
  );
  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <section
      ref={sectionRef}
      dir="rtl"
      data-layout-mode={layoutMode}
      className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      {/* پنل تنظیمات - سمت راست */}
      {isPanelInLayout("palette", layoutMode) && (
        <SketchColorPalette session={session} colors={COLORS} />
      )}
      {isPanelInLayout("settings", layoutMode) && (
        <SketchSettings
          session={session}
          previewDocument={previewStore ? null : previewDocument}
          onCommitText={commitTextDraft}
        />
      )}{" "}
      {/* </aside> */}
      {/* محیط طراحی - وسط */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {drawerPanels.length > 0 && (
          <div
            data-workspace-panel-bar=""
            className="gap-8x px-8x py-8x border-border-subtle bg-surface-subtle flex shrink-0 flex-row items-center overflow-x-auto border-b"
          >
            {drawerPanels.map((panel) => (
              <Button
                key={panel}
                color="ghost"
                variant="outlined"
                size="sm"
                data-workspace-panel-open={panel}
                aria-haspopup="dialog"
                aria-expanded={drawerPanel === panel}
                className="shrink-0"
                onPress={() => setOpenPanel(panel)}
              >
                {PANEL_TITLE[panel]}
              </Button>
            ))}
          </div>
        )}
        <SketchCanvas
          ref={canvasRef}
          onDeleteSelection={() =>
            removeSketchItems(session, "selection", () => {
              setPreviewDocument(null);
              setTransformMode("resize");
            })
          }
          onSelectAll={() => {
            if (session.textEdit.getSnapshot()) return false;
            selectAllCanvasItems(
              session.documentStore.getState().getDocument(),
              session.editorStore.getState(),
            );
            return true;
          }}
          onCopySelection={() => copySketchSelection(session)}

          onPasteSelection={(target) => {
            const result = pasteSketchClipboard(session, target);

            if (result) {
              setPreviewDocument(null);
              setTransformMode("resize");
            }

            return result;
          }}

          onDuplicateSelection={() => {
            const result = duplicateSketchSelection(session);

            if (result) {
              setPreviewDocument(null);
              setTransformMode("resize");
            }

            return result;
          }}
          viewport={viewport}
          onZoomAt={session.viewportStore.zoomAt}
          onScaleAt={session.viewportStore.scaleAt}
          onPan={session.viewportStore.pan}
          onViewportRestore={session.viewportStore.setViewport}
          onFitToPage={session.fitToPage}
          onCanvasSizeChange={
            layout.ready ? session.updateCanvasSize : undefined
          }
          onPageOrientationChange={session.setPageOrientation}
          onUnitChange={(unit) => {
            const store = session.documentStore.getState();

            if (store.getDocument().displayUnit === unit) return;

            store.applyChange({
              document: {
                displayUnit: unit,
              },
            });
          }}
          onImportSvg={() => pickAndImportSvg(session)}
          onOpenSvg={() => {
            if (document.items.length > 0) {
              setOpenSvgConfirmOpen(true);
              return;
            }
            pickAndImportSvg(session, "replace");
          }}
          document={renderDocument}
          selectedIds={selectedIds}
          selectionBounds={selectionBounds}
          rotationPivot={rotationPivot}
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
          onActiveToolChange={handleActiveToolChange}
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
      {isPanelInLayout("layers", layoutMode) && (
        <SketchLayers session={session} />
      )}
      {/* E-41-F-1 drawers: the same components, mounted only while open. */}
      <Sheet
        isOpen={drawerPanel === "settings"}
        onOpenChange={drawerOpenChange}
        isDismissable
        SheetName={PANEL_TITLE.settings}
        sheetClassName="w-[328px]! max-w-[100vw]! overflow-hidden"
        dialogClassName="flex flex-col"
      >
        <WorkspaceDrawerHeader panel="settings" onClose={closeDrawer} />
        <div className="flex min-h-0 flex-1 *:w-full!">
          <SketchSettings
            session={session}
            previewDocument={previewStore ? null : previewDocument}
            onCommitText={commitTextDraft}
          />
        </div>
      </Sheet>
      <Sheet
        isOpen={drawerPanel === "palette"}
        onOpenChange={drawerOpenChange}
        isDismissable
        SheetName={PANEL_TITLE.palette}
        sheetClassName="w-auto! max-w-[100vw]!"
        dialogClassName="flex flex-col"
      >
        <WorkspaceDrawerHeader panel="palette" onClose={closeDrawer} />
        <div className="flex min-h-0 flex-1 justify-start">
          <SketchColorPalette session={session} colors={COLORS} />
        </div>
      </Sheet>
      <LeftSheet
        isOpen={drawerPanel === "layers"}
        onOpenChange={drawerOpenChange}
        isDismissable
        modalName={PANEL_TITLE.layers}
        modalClassName="p-0! w-[300px]! max-w-[100vw]!"
        dialogClassName="gap-0!"
      >
        <WorkspaceDrawerHeader panel="layers" onClose={closeDrawer} />
        <div className="flex min-h-0 flex-1 *:w-full!">
          <SketchLayers session={session} />
        </div>
      </LeftSheet>
      <Modal
        isOpen={openSvgConfirmOpen}
        onOpenChange={setOpenSvgConfirmOpen}
        modalName="طرح فعلی پاک و فایل جدید جایگزین شود؟"
        modalClassName="max-w-sm"
        isDismissable
      >
        <p className="heading-4 text-font-error">
          طرح فعلی پاک و فایل جدید جایگزین شود؟
        </p>
        <div className="flex justify-end gap-2">
          <Button
            autoFocus
            variant="outlined"
            onPress={() => setOpenSvgConfirmOpen(false)}
          >
            انصراف
          </Button>
          <Button
            color="error"
            onPress={() => {
              setOpenSvgConfirmOpen(false);
              pickAndImportSvg(session, "replace");
            }}
          >
            باز کردن فایل
          </Button>
        </div>
      </Modal>
    </section>
  );
};

export default SketchWorkspace;
