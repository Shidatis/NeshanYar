import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
} from "react";
import { applyTextPropertyPreview } from "@/modules/dashboard/sketch/application/interactions/text/textEditSession";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type {
  Point,
  Rect,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import type { ViewportState } from "@/modules/dashboard/sketch/application/viewport/viewport";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import { CLICK_DRAG_THRESHOLD_CSS_PX } from "@/modules/dashboard/sketch/tools/shapeDrawTools";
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
  layoutText,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type { TextRange } from "@/modules/dashboard/sketch/domain/text/charFills";
import type { TextOverflowFrame } from "../canvas/render/SketchCanvas";
import { clickThresholdInDocumentUnits } from "../utils/workspacePointerThreshold";
import type { WorkspaceControllers } from "../utils/workspaceControllers";
import type { WorkspacePreview } from "./useWorkspacePreview";

/**
 * Text creation and editing (Stage 40-B Artistic, Stage 40-D Paragraph):
 * edit session snapshot + draft, artistic anchor, paragraph frame preview
 * (the text press is an owned "draw" gesture on the shared draw
 * controller), one-change commit, overflow frames, font preview, Escape /
 * tool change / selection exit and subscription cleanup.
 */
export function useWorkspaceText({
  session,
  viewport,
  activeToolId,
  selectedIds,
  controllers: {
    resize: resizeController,
    move: moveController,
    marquee: marqueeController,
    rotate: rotateController,
    draw: drawController,
  },
  preview: { renderDocument, textPreview },
  setTransformMode,
}: {
  session: SketchSession;
  viewport: Readonly<ViewportState>;
  activeToolId: string;
  selectedIds: string[];
  controllers: WorkspaceControllers;
  preview: WorkspacePreview;
  setTransformMode: Dispatch<SetStateAction<SelectionTransformMode>>;
}) {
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
      const message =
        commit.kind === "add"
          ? "متن اضافه شد"
          : commit.kind === "remove"
            ? "متن حذف شد"
            : "متن ویرایش شد";
      session.documentStore.getState().applyChange(commit.change, message);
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

    const id = createSketchId();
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
      createSketchId(),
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

  // Text press handed over by the draw gesture handlers (shared controller).
  const isTextCreatePointer = (pointerId: number) =>
    textCreateRef.current?.pointerId === pointerId;

  const previewTextCreate = (point: Point) => {
    // Text tool: only the would-be Paragraph frame is previewed.
    const create = textCreateRef.current;
    if (!create) return;
    const decision = resolveTextCreate(
      create.start,
      point,
      create.unitsPerCssPixel,
    );
    setTextFramePreview(decision.kind === "paragraph" ? decision.rect : null);
  };

  const cancelTextCreate = (pointerId: number) => {
    if (textCreateRef.current?.pointerId === pointerId) {
      // Escape / pointercancel / tool change: no text, selection untouched.
      textCreateRef.current = null;
      setTextFramePreview(null);
    }
  };

  // Stage 40-D: overflowing Paragraph frames (edited or selected) get a UI
  // indicator; the hidden lines stay in the text (DesignNext does not draw
  // lines whose top is below the frame).
  const textOverflowFrames: TextOverflowFrame[] = (() => {
    const frames: TextOverflowFrame[] = [];
    const consider = (
      item: SketchDocument["items"][number] | undefined,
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

  return {
    textEdit,
    textDraft,
    textAnchorRef,
    textFramePreview,
    textOverflowFrames,
    commitTextDraft,
    handleTextPlace,
    handleTextEditAt,
    handleTextCreateStart,
    handleTextDraftChange,
    handleTextSelectionChange,
    isTextCreatePointer,
    previewTextCreate,
    finishTextCreate,
    cancelTextCreate,
  };
}
