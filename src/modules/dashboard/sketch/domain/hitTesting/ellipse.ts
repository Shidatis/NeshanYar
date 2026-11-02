import type {
  Point,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  invertMatrix,
  transformPoint,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

type EllipseItem = Extract<SketchItem, { type: "ellipse" }>;

/**
 * بررسی قرارگیری نقطه داخل هندسه دایره یا بیضی.
 *
 * point در مختصات سند است.
 * محاسبه مستقل از Fill و Stroke انجام می‌شود.
 *
 * Transform می‌تواند شامل Translation،
 * Rotation و Non-uniform Scale باشد.
 */
export function hitTestEllipse(item: EllipseItem, point: Point): boolean {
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

  // Convert document point to local coordinates.
  const inverse = invertMatrix(item.transform);

  const localPoint = transformPoint(inverse, point);

  // Ellipse geometry in local coordinates.
  const rx = width / 2;
  const ry = height / 2;

  const cx = rx;
  const cy = ry;

  // Normalized ellipse equation:
  // ((x - cx) / rx)^2 + ((y - cy) / ry)^2 <= 1
  const nx = (localPoint.x - cx) / rx;
  const ny = (localPoint.y - cy) / ry;

  return nx * nx + ny * ny <= 1;
}
