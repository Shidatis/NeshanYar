import {
  IDENTITY_MATRIX,
  type Matrix2D,
  type Point,
  type Rect,
  type Size,
  type Stroke,
} from "../documents";
import { boundsFromPoints, transformedEllipseBounds } from "./bounds";
import { transformPoint } from "./matrix";
import { designNextStrokeScale } from "./strokeScale";

/** World units per CSS pixel are 1 / zoom. Required even for normal strokes. */
export interface VisualBoundsOptions {
  readonly zoom: number;
}

export function visualStrokeRadius(
  stroke: Stroke | null,
  options: VisualBoundsOptions,
): number {
  if (!Number.isFinite(options.zoom) || options.zoom <= 0) {
    throw new Error("Invalid visual bounds zoom");
  }

  if (!stroke || stroke.color.trim().toLowerCase() === "none") {
    return 0;
  }

  if (
    !Number.isFinite(stroke.width) ||
    stroke.width < 0 ||
    !Number.isFinite(stroke.miterLimit) ||
    stroke.miterLimit < 1
  ) {
    throw new Error("Invalid visual bounds stroke");
  }

  const width = stroke.mode === "hairline" ? 1 / options.zoom : stroke.width;

  switch (stroke.position) {
    case "inside":
      return 0;

    case "outside":
      return width;
  }
}

export function expandVisualBounds(bounds: Rect, x: number, y = x): Rect {
  const result = {
    x: bounds.x - x,
    y: bounds.y - y,
    width: bounds.width + 2 * x,
    height: bounds.height + 2 * y,
  };
  if (
    x < 0 ||
    y < 0 ||
    Object.values(result).some((v) => !Number.isFinite(v)) ||
    bounds.width < 0 ||
    bounds.height < 0
  )
    throw new Error("Invalid visual bounds");
  return result;
}

export function transformedVisualRect(bounds: Rect, transform: Matrix2D): Rect {
  expandVisualBounds(bounds, 0);
  return boundsFromPoints(
    [
      { x: bounds.x, y: bounds.y },
      { x: bounds.x + bounds.width, y: bounds.y },
      { x: bounds.x + bounds.width, y: bounds.y + bounds.height },
      { x: bounds.x, y: bounds.y + bounds.height },
    ].map((point) => transformPoint(transform, point)),
  );
}

/** Exact outer extents of a closed straight-edged path, including SVG joins. */
export function transformedStrokedVertexBounds(
  vertices: readonly Point[],
  transform: Matrix2D,
  stroke: Stroke | null,
  options: VisualBoundsOptions,
): Rect {
  if (vertices.length < 3)
    throw new Error("At least three vertices are required");
  const worldRadius = visualStrokeRadius(stroke, options);
  const world = vertices.map((point) => transformPoint(transform, point));
  if (!worldRadius) return boundsFromPoints(world);
  // Normal: DesignNext model (C-4-F stretch fix), the stroke lives in LOCAL
  // units (width / hypot(a, b)) and is scaled by the transform with the
  // geometry. Hairline: fixed CSS pixels in world space.
  const local = stroke.mode !== "hairline";
  const radius = local
    ? worldRadius / designNextStrokeScale(transform)
    : worldRadius;
  const points = local ? [...vertices] : world;
  const matrix = local ? transform : IDENTITY_MATRIX;
  // A round stroke is the path's Minkowski sum with a disk. Affine support
  // extents use row norms, not scale averages (also handles shear / reflection).
  if (stroke.join === "round") {
    return expandVisualBounds(
      boundsFromPoints(world),
      radius * Math.hypot(matrix.a, matrix.c),
      radius * Math.hypot(matrix.b, matrix.d),
    );
  }
  const candidates: Point[] = [...points];
  const directions = points.map((point, index) => {
    const next = points[(index + 1) % points.length];
    const dx = next.x - point.x,
      dy = next.y - point.y;
    const length = Math.hypot(dx, dy);
    if (!length) throw new Error("Degenerate stroke edge");
    return { x: dx / length, y: dy / length };
  });
  points.forEach((point, index) => {
    const before = directions[(index + points.length - 1) % points.length];
    const after = directions[index];
    for (const direction of [before, after]) {
      for (const sign of [-1, 1])
        candidates.push({
          x: point.x - sign * radius * direction.y,
          y: point.y + sign * radius * direction.x,
        });
    }
    const cross = before.x * after.y - before.y * after.x;
    const denominator = 1 + before.x * after.x + before.y * after.y;
    if (
      stroke.join !== "miter" ||
      Math.abs(cross) < 1e-12 ||
      denominator <= 1e-12
    )
      return;
    const sign = -Math.sign(cross);
    const dx = (-sign * (before.y + after.y)) / denominator;
    const dy = (sign * (before.x + after.x)) / denominator;
    // SVG falls back to bevel when the miter ratio exceeds the limit.
    if (Math.hypot(dx, dy) <= stroke.miterLimit)
      candidates.push({
        x: point.x + radius * dx,
        y: point.y + radius * dy,
      });
  });
  return boundsFromPoints(
    candidates.map((point) => transformPoint(matrix, point)),
  );
}

/** Ellipse plus a centered stroke: support(ellipse) + support(stroke disk). */
export function transformedStrokedEllipseBounds(
  size: Size,
  transform: Matrix2D,
  stroke: Stroke | null,
  options: VisualBoundsOptions,
): Rect {
  const worldRadius = visualStrokeRadius(stroke, options);
  // Normal: local stroke scaled by the transform (DesignNext model).
  const local = !!stroke && stroke.mode !== "hairline";
  const radius = local
    ? worldRadius / designNextStrokeScale(transform)
    : worldRadius;
  const matrix = local ? transform : IDENTITY_MATRIX;
  return expandVisualBounds(
    transformedEllipseBounds(size, transform),
    radius * Math.hypot(matrix.a, matrix.c),
    radius * Math.hypot(matrix.b, matrix.d),
  );
}
