import { useRef } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import { calculateRotationAroundPivot } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationGeometry";
// TEMPORARY 39-B-2 bridge: finish-error cleanup (removable with the router).
import { runFinishWithCleanup } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import type { WorkspaceControllers } from "../utils/workspaceControllers";
import type { WorkspacePreview } from "./useWorkspacePreview";

/**
 * Rotate gesture (Rotate mode): pivot captured once at start, per-frame
 * preview with the editor delta, commit (one change) + pivot / rotation
 * state recording, cancel.
 */
export function useWorkspaceRotation({
  session,
  document,
  selectedIds,
  transformMode,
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
  transformMode: SelectionTransformMode;
  controllers: WorkspaceControllers;
  preview: WorkspacePreview;
}) {
  const rotatePointerRef = useRef<{
    pointerId: number;
    startPoint: Point;
    pivot: Point;
    selectedIds: string[];
  } | null>(null);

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

    if (selectedIds.length > 1 || document.items.some(item =>
        item.type === "group" && item.id === selectedIds[0])) {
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

    session.documentStore
      .getState()
      .applyChange(change, "اشکال چرخانده شدند");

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

  return {
    handleRotateStart,
    handleRotateMove,
    handleRotateEnd,
    handleRotateCancel,
  };
}
