import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import type { ViewportState } from "@/modules/dashboard/sketch/application/viewport/viewport";
import type { ResizeHandle } from "@/modules/dashboard/sketch/application/interactions/resize/resizeHandle";
import type { ResizePointerModifiers } from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import { resolveSketchVisualBounds } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
// TEMPORARY 39-B-2 bridge: finish-error cleanup (removable with the router).
import { runFinishWithCleanup } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import type { WorkspaceControllers } from "../utils/workspaceControllers";
import type { WorkspacePreview } from "./useWorkspacePreview";

/** Resize gesture: start, per-frame preview, commit (one change), cancel. */
export function useWorkspaceResize({
  session,
  document,
  selectedIds,
  viewport,
  controllers: {
    resize: resizeController,
    move: moveController,
    marquee: marqueeController,
    rotate: rotateController,
  },
  preview: { previewFrames, setPreviewDocument, publishTransformPreview },
}: {
  session: SketchSession;
  document: SketchDocument;
  selectedIds: string[];
  viewport: Readonly<ViewportState>;
  controllers: WorkspaceControllers;
  preview: WorkspacePreview;
}) {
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
      const preview = resizeController.preview(pointerId, point, {
        ...modifiers,
        lockAspectRatio: session.editorStore.getState().aspectRatioLocked,
      });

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
      () => resizeController.finish(pointerId, point, {
        ...modifiers,
        lockAspectRatio: session.editorStore.getState().aspectRatioLocked,
      }),
      [
        () => resizeController.cancel(pointerId),
        () => setPreviewDocument(null),
        () => publishTransformPreview(null),
      ],
    );
    setPreviewDocument(null);
    publishTransformPreview(null);
    if (change) {
      session.documentStore
        .getState()
        .applyChange(change, "اندازه اشکال تغییر کرد");
    }
  };

  const handleResizeCancel = (pointerId: number) => {
    if (resizeController.cancel(pointerId)) {
      setPreviewDocument(null);
      publishTransformPreview(null);
    }
  };

  return {
    handleResizeStart,
    handleResizeMove,
    handleResizeEnd,
    handleResizeCancel,
  };
}
