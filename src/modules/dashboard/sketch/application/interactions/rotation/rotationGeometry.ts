import type { Point, Rect } from "@/modules/dashboard/sketch/domain/documents";

export interface RotationResult {
  center: Point;
  angleDegrees: number;
}

function isFinitePoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

export function calculateRotation(
  bounds: Rect,
  start: Point,
  current: Point,
): RotationResult | null {
  if (
    ![bounds.x, bounds.y, bounds.width, bounds.height].every(Number.isFinite) ||
    bounds.width <= 0 ||
    bounds.height <= 0 ||
    !isFinitePoint(start) ||
    !isFinitePoint(current)
  ) {
    return null;
  }

  return calculateRotationAroundPivot(
    {
      x: bounds.x + bounds.width / 2,
      y: bounds.y + bounds.height / 2,
    },
    start,
    current,
  );
}

/**
 * T-151: rotation angle around an explicit, fixed pivot (document coords).
 * The pivot is captured once at rotate start (see rotationPivot.ts) and is
 * never re-derived from a live preview bounding box.
 */
export function calculateRotationAroundPivot(
  pivot: Point,
  start: Point,
  current: Point,
): RotationResult | null {
  if (
    !isFinitePoint(pivot) ||
    !isFinitePoint(start) ||
    !isFinitePoint(current)
  ) {
    return null;
  }

  const center = { x: pivot.x, y: pivot.y };

  const startX = start.x - center.x;
  const startY = start.y - center.y;
  const currentX = current.x - center.x;
  const currentY = current.y - center.y;

  // Rotation cannot be measured when either
  // pointer position coincides with the pivot.
  if (
    Math.hypot(startX, startY) < 1e-9 ||
    Math.hypot(currentX, currentY) < 1e-9
  ) {
    return null;
  }

  const startAngle = Math.atan2(startY, startX);
  const currentAngle = Math.atan2(currentY, currentX);

  let delta = ((currentAngle - startAngle) * 180) / Math.PI;

  // Normalize to [-180, 180).
  delta = ((((delta + 180) % 360) + 360) % 360) - 180;

  if (Math.abs(delta) < 1e-10) {
    return null;
  }

  return {
    center,
    angleDegrees: delta,
  };
}
