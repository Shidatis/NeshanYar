import type {
  Point,
  SketchDocument,
  SketchDocumentChange,
} from "@/modules/dashboard/sketch/domain/documents";

import type { ResizeCornerHandle } from "@/modules/dashboard/sketch/operations/resize-selection";

import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
  getCornerResizeDragPreview,
  type CornerResizeDrag,
} from "@/modules/dashboard/sketch/application/interactions/cornerResizeDrag";

import type { CornerResizeOptions } from "@/modules/dashboard/sketch/application/interactions/cornerResize";

export interface ResizePointerModifiers {
  shiftKey: boolean;
  altKey: boolean;
}

function toResizeOptions(
  modifiers: ResizePointerModifiers,
): CornerResizeOptions {
  return {
    fromCenter: modifiers.shiftKey,
    lockAspectRatio: modifiers.altKey,
  };
}

export function createCornerResizePointerController() {
  let active: {
    pointerId: number;
    drag: CornerResizeDrag;
  } | null = null;

  return {
    start(
      document: SketchDocument,
      selectedIds: readonly string[],
      handle: ResizeCornerHandle,
      pointerId: number,
    ): boolean {
      if (active) return false;

      const drag = beginCornerResizeDrag(document, selectedIds, handle);

      if (!drag) return false;

      active = { pointerId, drag };
      return true;
    },

    preview(
      pointerId: number,
      point: Point,
      modifiers: ResizePointerModifiers,
    ): SketchDocument | null {
      if (!active || active.pointerId !== pointerId) {
        return null;
      }

      return getCornerResizeDragPreview(
        active.drag,
        point,
        toResizeOptions(modifiers),
      );
    },

    finish(
      pointerId: number,
      point: Point,
      modifiers: ResizePointerModifiers,
    ): SketchDocumentChange | null {
      if (!active || active.pointerId !== pointerId) {
        return null;
      }

      const drag = active.drag;

      // Finish exactly once.
      active = null;

      return getCornerResizeDragChange(drag, point, toResizeOptions(modifiers));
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
  };
}
