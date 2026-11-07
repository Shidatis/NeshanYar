import type { Point, Rect } from "@/modules/dashboard/sketch/domain/documents";

import {
  getAnchorForDraggedCorner,
  getResizeAnchorPoint,
  type ResizeCornerHandle,
  type ResizeSelectionPayload,
} from "@/modules/dashboard/sketch/operations/resize-selection";

export interface CornerResizeOptions {
  fromCenter?: boolean;
  lockAspectRatio?: boolean;
}

const MIN_SCALE = 1e-6;

const CORNER_FACTORS = {
  "top-left": { x: 0, y: 0 },
  "top-right": { x: 1, y: 0 },
  "bottom-left": { x: 0, y: 1 },
  "bottom-right": { x: 1, y: 1 },
} as const;

/**
 * Calculates resize dimensions from a
 * dragged corner in document coordinates.
 *
 * Pure calculation:
 * - Does not modify items
 * - Does not commit history
 * - Does not access React or Canvas
 */
export function calculateCornerResize(
  bounds: Rect,
  handle: ResizeCornerHandle,
  pointer: Point,
  options: CornerResizeOptions = {},
): ResizeSelectionPayload | null {
  const { fromCenter = false, lockAspectRatio = false } = options;

  if (
    ![
      bounds.x,
      bounds.y,
      bounds.width,
      bounds.height,
      pointer.x,
      pointer.y,
    ].every(Number.isFinite) ||
    bounds.width <= 0 ||
    bounds.height <= 0
  ) {
    return null;
  }

  const factors = CORNER_FACTORS[handle];

  if (!factors) {
    return null;
  }

  const anchor = getAnchorForDraggedCorner(handle, fromCenter);

  const fixedPoint = getResizeAnchorPoint(bounds, anchor);

  const originalCorner = {
    x: bounds.x + bounds.width * factors.x,
    y: bounds.y + bounds.height * factors.y,
  };

  const originalVector = {
    x: originalCorner.x - fixedPoint.x,
    y: originalCorner.y - fixedPoint.y,
  };

  const pointerVector = {
    x: pointer.x - fixedPoint.x,
    y: pointer.y - fixedPoint.y,
  };

  let sx: number;
  let sy: number;

  if (lockAspectRatio) {
    // Project the pointer displacement onto
    // the original corner-to-anchor vector.
    // This produces a uniform scale.
    const lengthSquared = originalVector.x ** 2 + originalVector.y ** 2;

    if (lengthSquared <= 0) {
      return null;
    }

    const scale =
      (pointerVector.x * originalVector.x +
        pointerVector.y * originalVector.y) /
      lengthSquared;

    sx = scale;
    sy = scale;
  } else {
    // Independent horizontal and vertical
    // scaling when aspect ratio is unlocked.
    sx = pointerVector.x / originalVector.x;

    sy = pointerVector.y / originalVector.y;
  }

  // No negative scaling or flipping yet.
  if (
    !Number.isFinite(sx) ||
    !Number.isFinite(sy) ||
    sx <= MIN_SCALE ||
    sy <= MIN_SCALE
  ) {
    return null;
  }

  // Avoid creating a history entry for
  // a pointer that has not moved.
  if (Math.abs(sx - 1) < 1e-12 && Math.abs(sy - 1) < 1e-12) {
    return null;
  }

  return {
    targetWidth: bounds.width * sx,
    targetHeight: bounds.height * sy,
    anchor,
  };
}
