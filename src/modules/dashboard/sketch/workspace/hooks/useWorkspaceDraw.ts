import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import {
  createShapeDrawToolRegistry,
  getShapeClickSize,
} from "@/modules/dashboard/sketch/tools/shapeDrawTools";
// TEMPORARY 39-B-2 bridge: finish-error cleanup (removable with the router).
import { runFinishWithCleanup } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import { clickThresholdInDocumentUnits } from "../utils/workspacePointerThreshold";
import type { WorkspaceControllers } from "../utils/workspaceControllers";
import type { WorkspacePreview } from "./useWorkspacePreview";
import type { useWorkspaceText } from "./useWorkspaceText";

/**
 * Shape draw gesture (registry tools): start, preview, commit (one change,
 * new shape selected, back to Select), cancel. A text-tool press on the same
 * draw controller is handed to the text hook.
 */
export function useWorkspaceDraw({
  session,
  document,
  activeToolId,
  controllers: {
    resize: resizeController,
    move: moveController,
    marquee: marqueeController,
    rotate: rotateController,
    draw: drawController,
  },
  preview: { setPreviewDocument, previewFrames },
  text,
  setTransformMode,
}: {
  session: SketchSession;
  document: SketchDocument;
  activeToolId: string;
  controllers: WorkspaceControllers;
  preview: WorkspacePreview;
  text: ReturnType<typeof useWorkspaceText>;
  setTransformMode: Dispatch<SetStateAction<SelectionTransformMode>>;
}) {
  const [drawToolRegistry] = useState(() => createShapeDrawToolRegistry());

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
      createSketchId(),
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
    previewFrames.schedule(() => {
      if (text.isTextCreatePointer(pointerId)) {
        text.previewTextCreate(point);
        return;
      }

      const preview = drawController.preview(pointerId, point);
      if (preview) setPreviewDocument(preview);
    });
  };

  const handleDrawEnd = (pointerId: number, point: Point) => {
    previewFrames.cancel();
    if (text.isTextCreatePointer(pointerId)) {
      text.finishTextCreate(pointerId, point);
      return;
    }

    const result = runFinishWithCleanup(
      () => drawController.finish(pointerId, point),
      [() => drawController.cancel(pointerId), () => setPreviewDocument(null)],
    );

    // Preview is never committed directly.
    setPreviewDocument(null);

    if (!result) return;

    session.documentStore
      .getState()
      .applyChange(result.change, "شکل جدید رسم شد");

    // Only the new shape is selected; the previous selection ends here.
    session.editorStore.getState().selectItems([result.itemId], "replace");
    setTransformMode("resize");
    // After a successful draw, return to Select (Stage 40).
    session.editorStore.getState().setActiveTool("select");
  };

  const handleDrawCancel = (pointerId: number) => {
    previewFrames.cancel();
    text.cancelTextCreate(pointerId);

    if (!drawController.cancel(pointerId)) {
      return;
    }

    setPreviewDocument(null);
  };

  return { handleDrawStart, handleDrawMove, handleDrawEnd, handleDrawCancel };
}
