import type {
  Point,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  invertMatrix,
  transformPoint,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

type RectangleItem = Extract<SketchItem, { type: "rectangle" }>;

/**
 * بررسی قرارگیری نقطه در محدوده هندسی مستطیل.
 *
 * point در مختصات سند است.
 * item.transform می‌تواند شامل
 * Translation, Rotation و Scale باشد.
 *
 * انتخاب مستقل از Fill و Stroke است.
 */
export function hitTestRectangle(item: RectangleItem, point: Point): boolean {
  const { width, height } = item.size;

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0 ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  ) {
    return false;
  }

  // Convert document coordinates to
  // the rectangle's local coordinates.
  const inverse = invertMatrix(item.transform);

  const localPoint = transformPoint(inverse, point);

  // The local rectangle starts at (0, 0).
  return (
    localPoint.x >= 0 &&
    localPoint.x <= width &&
    localPoint.y >= 0 &&
    localPoint.y <= height
  );
}
