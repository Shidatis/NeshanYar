import type {
  Point,
  StarItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { getStarVertices } from "@/modules/dashboard/sketch/domain/shapes";

import {
  invertMatrix,
  transformPoint,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { isPointInClosedPolygon } from "@/modules/dashboard/sketch/domain/hitTesting/polygon";

/**
 * Hit Testing برای ستاره.
 *
 * point در مختصات سند است.
 * رأس‌ها از هندسه واقعی DesignNext
 * و با innerRatio خود Item ساخته می‌شوند.
 *
 * انتخاب مستقل از Fill و Stroke است.
 */
export function hitTestStar(item: StarItem, point: Point): boolean {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    return false;
  }

  // Generate exact local-space vertices.
  const vertices = getStarVertices(item);

  // Convert document point to local space.
  const inverse = invertMatrix(item.transform);

  const localPoint = transformPoint(inverse, point);

  // Even-odd rule, including boundaries.
  return isPointInClosedPolygon(vertices, localPoint);
}
