import type {
  Point,
  SketchDocument,
  SketchDocumentChange,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  beginRotationDrag,
  getRotationDragChange,
  getRotationDragPreview,
  type RotationDrag,
} from "@/modules/dashboard/sketch/application/interactions/rotation/rotationDrag";
import type { DocumentPoint } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";

/**
 * Manages a single rotation pointer session.
 *
 * - One active pointer at a time
 * - All previews use the original document
 * - No history changes during pointer movement
 * - Finish produces one atomic change
 */
export function createRotationPointerController() {
  let active: {
    pointerId: number;
    drag: RotationDrag;
  } | null = null;

  return {
    start(
      document: SketchDocument,
      selectedIds: readonly string[],
      startPoint: Point,
      pointerId: number,
      options?: { readonly pivotDoc: DocumentPoint },
    ): boolean {
      if (active) {
        return false;
      }

      const drag = beginRotationDrag(
        document,
        selectedIds,
        startPoint,
        options,
      );

      if (!drag) {
        return false;
      }

      active = {
        pointerId,
        drag,
      };

      return true;
    },

    preview(pointerId: number, point: Point): SketchDocument | null {
      if (!active || active.pointerId !== pointerId) {
        return null;
      }

      return getRotationDragPreview(active.drag, point);
    },

    finish(pointerId: number, point: Point): SketchDocumentChange | null {
      if (!active || active.pointerId !== pointerId) {
        return null;
      }

      const drag = active.drag;

      // Prevent duplicate commits.
      active = null;

      return getRotationDragChange(drag, point);
    },

    cancel(pointerId?: number): boolean {
      if (
        !active ||
        (pointerId !== undefined && active.pointerId !== pointerId)
      ) {
        return false;
      }

      active = null;
      return true;
    },

    isActive(): boolean {
      return active !== null;
    },

    /** T-151: the pivot captured at rotate start (fixed for the drag). */
    getPivot(): DocumentPoint | null {
      return active ? active.drag.center : null;
    },
  };
}
