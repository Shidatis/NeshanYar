import type {
  Point,
  SketchDocument,
  SketchDocumentChange,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
  getCornerResizeDragPreview,
  type CornerResizeDrag,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizeDrag";

import type { CornerResizeOptions } from "@/modules/dashboard/sketch/application/interactions/resize/cornerResize";
import { isSideResizeHandle, type ResizeHandle } from "./resizeHandle";
import type { GeometryBoundsResolver } from "../../../domain/transform/bounds";
export interface ResizePointerModifiers {
  shiftKey: boolean;
  altKey: boolean;
  lockAspectRatio?: boolean;
}

function toResizeOptions(
  modifiers: ResizePointerModifiers,
  handle: ResizeHandle,
): CornerResizeOptions {
  return {
    fromCenter: modifiers.shiftKey,
    lockAspectRatio:
      modifiers.altKey ||
      (!isSideResizeHandle(handle) && modifiers.lockAspectRatio === true),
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
      handle: ResizeHandle,
      pointerId: number,
      visualResolver?: GeometryBoundsResolver,
      startPoint?: Point,
      visualTolerance?: number,
    ): boolean {
      if (active) return false;

      const drag = beginCornerResizeDrag(
        document,
        selectedIds,
        handle,
        visualResolver,
        startPoint,
        visualTolerance,
      );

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
        toResizeOptions(modifiers, active.drag.handle),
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

      return getCornerResizeDragChange(
        drag,
        point,
        toResizeOptions(modifiers, drag.handle),
      );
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
