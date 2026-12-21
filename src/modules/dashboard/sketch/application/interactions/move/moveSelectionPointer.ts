import type {
  Point,
  SketchDocument,
  SketchDocumentChange,
} from "@/modules/dashboard/sketch/domain/documents";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

import {
  beginMoveSelectionDrag,
  getMoveSelectionDragDelta,
  getMoveSelectionDragPreview,
  type MoveSelectionDrag,
} from "./moveSelectionDrag";

const registry = createSketchOperationRegistry();
const MIN_MOVE_DISTANCE = 4;

export interface MovePointerFinish {
  didDrag: boolean;
  change: SketchDocumentChange | null;
}

/**
 * Preserve group selection when dragging
 * an already-selected item.
 *
 * Clicking without dragging is handled
 * separately on PointerUp.
 */
export function resolveMoveSelectionIds(
  clickedId: string,
  selectedIds: readonly string[],
): string[] {
  return selectedIds.includes(clickedId) ? [...selectedIds] : [clickedId];
}

function isRealDrag(drag: MoveSelectionDrag, point: Point, threshold: number): boolean {
  const delta = getMoveSelectionDragDelta(drag, point);

  return !!delta && Math.hypot(delta.dx, delta.dy) >= threshold;
}

export function createMoveSelectionPointerController() {
  let active: {
    pointerId: number;
    drag: MoveSelectionDrag;
    dragThreshold: number;
    didDrag: boolean;
  } | null = null;

  return {
    start(
      document: SketchDocument,
      selectedIds: readonly string[],
      point: Point,
      pointerId: number,
      dragThreshold = MIN_MOVE_DISTANCE,
    ): boolean {
      if (active || !Number.isFinite(dragThreshold) || dragThreshold <= 0) return false;

      const drag = beginMoveSelectionDrag(document, selectedIds, point);

      if (!drag) return false;

      active = { pointerId, drag, dragThreshold, didDrag: false };
      return true;
    },

    preview(pointerId: number, point: Point, resolvedPoint: Point = point): SketchDocument | null {
      if (!active || active.pointerId !== pointerId) {
        return null;
      }

      if (isRealDrag(active.drag, point, active.dragThreshold)) active.didDrag = true;
      if (!active.didDrag) {
        return active.drag.initialDocument;
      }

      return getMoveSelectionDragPreview(active.drag, resolvedPoint);
    },

    finish(pointerId: number, point: Point, resolvedPoint: Point = point): MovePointerFinish | null {
      if (!active || active.pointerId !== pointerId) {
        return null;
      }

      const { drag, dragThreshold, didDrag } = active;
      active = null;

      if (!didDrag && !isRealDrag(drag, point, dragThreshold)) {
        return {
          didDrag: false,
          change: null,
        };
      }

      const delta = getMoveSelectionDragDelta(drag, resolvedPoint);

      if (!delta) {
        return {
          didDrag: true,
          change: null,
        };
      }

      return {
        didDrag: true,
        change: registry.buildChange(
          "move-selection",
          {
            document: drag.initialDocument,
            selectedIds: [...drag.selectedIds],
          },
          delta,
        ),
      };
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
