import type {
  Rect,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import {
  isGeometryBoundsSupported,
  resolveSketchGeometryBounds,
} from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { isRectFullyInside, isRectIntersecting } from "./marqueeGeometry";
import { createItemVisibilityResolver } from "../../../domain/groups/groupTree";

/**
 * Returns IDs of all visible geometric items
 * completely enclosed by a marquee rectangle.
 *
 * Pure function:
 * - Does not update selection
 * - Does not modify document
 * - Does not affect history
 */
export type MarqueeCoverage = "contain" | "intersect";

export function getMarqueeSelectedIds(
  document: SketchDocument,
  marquee: Rect,
  coverage: MarqueeCoverage = "contain",
): string[] {
  if (
    ![marquee.x, marquee.y, marquee.width, marquee.height].every(
      Number.isFinite,
    ) ||
    marquee.width <= 0 ||
    marquee.height <= 0
  ) {
    return [];
  }

  const result: string[] = [];
  const visible = createItemVisibilityResolver(document.items);

  for (const item of document.items) {
    if (!visible(item.id)) {
      continue;
    }

    // Only items supported by Sketch geometry bounds
    // (shapes + measurable Artistic text, Stage 40-B).
    if (!isGeometryBoundsSupported(item)) {
      continue;
    }

    const bounds = getSelectionGeometryBounds(
      document,
      [item.id],
      resolveSketchGeometryBounds,
    );

    if (!bounds) {
      continue;
    }

    const matched =
      coverage === "intersect"
        ? isRectIntersecting(marquee, bounds)
        : isRectFullyInside(marquee, bounds);

    if (matched) {
      result.push(item.id);
    }
  }

  return result;
}
