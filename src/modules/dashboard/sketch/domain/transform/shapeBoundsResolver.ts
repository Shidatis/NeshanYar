import type {
  Matrix2D,
  Point,
  Rect,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  boundsFromPoints,
  transformedRectangleBounds,
  transformedEllipseBounds,
  type GeometryBoundsResolver,
} from "@/modules/dashboard/sketch/domain/transform/bounds";

import { transformPoint } from "@/modules/dashboard/sketch/domain/transform/matrix";

// ============================================
// Types
// ============================================

export type PolygonItem = Extract<SketchItem, { type: "polygon" }>;

export type StarItem = Extract<SketchItem, { type: "star" }>;

export type TextGeometryItem = Extract<SketchItem, { type: "text" }>;

/**
 * Stage 40-B: measured local box of an Artistic text item
 * (see domain/text/textMetrics). Null = empty text. E-42-B-Fix: x / y are
 * the real origin (Artistic ink can start above the first line box, y < 0).
 */
export type TextLocalBoundsProvider = (item: TextGeometryItem) => Rect | null;

/**
 * Vertex providers must return the exact
 * local-space vertices used for rendering.
 *
 * No approximate or independent geometry
 * should be supplied.
 */
export interface ParametricVertexProviders {
  readonly polygon: (item: PolygonItem) => readonly Point[];

  readonly star: (item: StarItem) => readonly Point[];
}

// ============================================
// Vertex Bounds
// ============================================

/**
 * Calculates exact geometry bounds of a
 * straight-edged closed shape after applying
 * its affine transform.
 *
 * Supports polygons, stars and other
 * straight-edged closed shapes.
 *
 * Does not include stroke bounds.
 */
export function transformedVertexBounds(
  vertices: readonly Point[],
  transform: Matrix2D,
): Rect {
  if (vertices.length < 3) {
    throw new Error("At least three vertices are required");
  }

  const transformed = vertices.map((point) => transformPoint(transform, point));

  const bounds = boundsFromPoints(transformed);

  if (bounds.width <= 0 || bounds.height <= 0) {
    throw new Error("Degenerate vertex geometry");
  }

  return bounds;
}

/**
 * E-42-B-Fix: axis-aligned bounds of a local rect with ANY origin after the
 * full affine transform (translation, rotation, scale, shear).
 */
export function transformedLocalRectBounds(
  rect: Rect,
  transform: Matrix2D,
): Rect {
  return boundsFromPoints(
    [
      { x: rect.x, y: rect.y },
      { x: rect.x + rect.width, y: rect.y },
      { x: rect.x + rect.width, y: rect.y + rect.height },
      { x: rect.x, y: rect.y + rect.height },
    ].map((point) => transformPoint(transform, point)),
  );
}

// ============================================
// Geometry Bounds Resolver
// ============================================

/**
 * Creates a geometry bounds resolver.
 *
 * Rectangle and ellipse use analytic bounds.
 *
 * Polygon and star use the exact local
 * vertices supplied by their geometry
 * modules.
 *
 * Unsupported types fail explicitly.
 */
export function createShapeBoundsResolver(
  providers: ParametricVertexProviders,
  textLocalBounds?: TextLocalBoundsProvider,
): GeometryBoundsResolver {
  return (item: SketchItem): Rect => {
    switch (item.type) {
      case "rectangle":
        return transformedRectangleBounds(item.size, item.transform);

      case "ellipse":
        return transformedEllipseBounds(item.size, item.transform);

      case "polygon":
        return transformedVertexBounds(providers.polygon(item), item.transform);

      case "star":
        return transformedVertexBounds(providers.star(item), item.transform);

      case "text": {
        const local = textLocalBounds ? textLocalBounds(item) : null;

        if (!local) {
          throw new Error(`Unsupported geometry: ${item.type}`);
        }

        // E-42-B-Fix: keep the measured origin (same local box as the
        // Renderer's layoutText and the rotation pivot). Paragraph = frame.
        return transformedLocalRectBounds(local, item.transform);
      }

      default:
        throw new Error(`Unsupported geometry: ${item.type}`);
    }
  };
}
