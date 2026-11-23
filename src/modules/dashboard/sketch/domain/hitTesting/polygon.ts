import type {
  Point,
  PolygonItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { getPolygonVertices } from "@/modules/dashboard/sketch/domain/shapes";

import {
  invertMatrix,
  transformPoint,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

const EDGE_EPSILON = 1e-9;

/**
 * Checks whether a point lies on a segment.
 */
function isPointOnSegment(point: Point, a: Point, b: Point): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;

  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.hypot(point.x - a.x, point.y - a.y) <= EDGE_EPSILON;
  }

  const length = Math.sqrt(lengthSquared);

  const cross = (point.x - a.x) * dy - (point.y - a.y) * dx;

  if (Math.abs(cross) / length > EDGE_EPSILON) {
    return false;
  }

  const projection =
    ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared;

  return projection >= 0 && projection <= 1;
}

/**
 * Point-in-polygon using the even-odd rule.
 *
 * Works for convex and concave closed
 * polygons, including the star geometry
 * used by Sketch.
 *
 * Boundary points are included.
 */
export function isPointInClosedPolygon(
  vertices: readonly Point[],
  point: Point,
): boolean {
  if (
    vertices.length < 3 ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  ) {
    return false;
  }

  let inside = false;

  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const a = vertices[j];
    const b = vertices[i];

    if (isPointOnSegment(point, a, b)) {
      return true;
    }

    const intersects =
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;

    if (intersects) {
      inside = !inside;
    }
  }

  return inside;
}

/**
 * Hit testing for PolygonItem.
 *
 * The input point is in document space.
 *
 * The item is tested using the exact
 * vertices provided by domain/shapes.
 *
 * Independent of fill and stroke.
 */
export function hitTestPolygon(item: PolygonItem, point: Point): boolean {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    return false;
  }

  const vertices = getPolygonVertices(item);

  const inverse = invertMatrix(item.transform);

  const localPoint = transformPoint(inverse, point);

  return isPointInClosedPolygon(vertices, localPoint);
}
