import { useRef, type Dispatch, type SetStateAction } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type { Point } from "@/modules/dashboard/sketch/domain/documents";
import type { ViewportState } from "@/modules/dashboard/sketch/application/viewport/viewport";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import { resolveMoveSelectionIds } from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";
import {
  getNextSelectionTransformMode,
  type SelectionTransformMode,
} from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
// TEMPORARY 39-B-2 bridge: finish-error cleanup (removable with the router).
import { runFinishWithCleanup } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import { clickThresholdInDocumentUnits } from "../utils/workspacePointerThreshold";
import type { WorkspaceControllers } from "../utils/workspaceControllers";
import type { WorkspacePreview } from "./useWorkspacePreview";

/**
 * Move gesture: hit + start (selects a new object first), per-frame preview,
 * commit (one change) or click (Resize / Rotate toggle), cancel.
 */
export function useWorkspaceMove({
  session,
  viewport,
  controllers: {
    resize: resizeController,
    move: moveController,
    marquee: marqueeController,
  },
  preview: { previewFrames, setPreviewDocument, publishTransformPreview },
  setTransformMode,
}: {
  session: SketchSession;
  viewport: Readonly<ViewportState>;
  controllers: WorkspaceControllers;
  preview: WorkspacePreview;
  setTransformMode: Dispatch<SetStateAction<SelectionTransformMode>>;
}) {
  const movePointerRef = useRef<{
    pointerId: number;
    clickedId: string;
    selectedIdsBeforePointerDown: string[];
  } | null>(null);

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
        session.documentStore
          .getState()
          .applyChange(result.change, "اشکال جابه‌جا شدند");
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

  return { handleMoveStart, handleMoveMove, handleMoveEnd, handleMoveCancel };
}
