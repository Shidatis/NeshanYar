import type { Point } from "@/modules/dashboard/sketch/domain/documents";

import {
  invertMatrix,
  transformPoint,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

/**
 * Converts browser client coordinates to
 * SVG document coordinates.
 *
 * Uses the SVG screen transformation matrix,
 * so CSS scaling and SVG viewBox are respected.
 *
 * Returns null if conversion is not possible.
 */
export function clientPointToDocument(
  svg: SVGSVGElement,
  clientPoint: Point,
): Point | null {
  if (!Number.isFinite(clientPoint.x) || !Number.isFinite(clientPoint.y)) {
    return null;
  }

  const ctm = svg.getScreenCTM();

  if (!ctm) {
    return null;
  }

  const matrix = {
    a: ctm.a,
    b: ctm.b,
    c: ctm.c,
    d: ctm.d,
    e: ctm.e,
    f: ctm.f,
  };

  if (!Object.values(matrix).every(Number.isFinite)) {
    return null;
  }

  const determinant = matrix.a * matrix.d - matrix.b * matrix.c;

  if (!Number.isFinite(determinant) || determinant === 0) {
    return null;
  }

  const point = transformPoint(invertMatrix(matrix), clientPoint);

  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    return null;
  }

  return point;
}
