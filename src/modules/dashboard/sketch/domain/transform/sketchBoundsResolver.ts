import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import { parametricVertexProviders } from "@/modules/dashboard/sketch/domain/shapes";
import { measureTextLocalBounds } from "@/modules/dashboard/sketch/domain/text/textMetrics";

import { createShapeBoundsResolver } from "./shapeBoundsResolver";

export const resolveSketchGeometryBounds = createShapeBoundsResolver(
  parametricVertexProviders,
  // Uses the installed text measurer (real SVG measurement in the browser).
  (item) => measureTextLocalBounds(item),
);

/**
 * Stage 40-B: whether resolveSketchGeometryBounds can resolve `item`
 * (selection overlay, marquee). Replaces the hard-coded shape type sets so
 * Artistic text with measurable content takes part in selection.
 */
export function isGeometryBoundsSupported(item: SketchItem): boolean {
  switch (item.type) {
    case "rectangle":
    case "ellipse":
    case "polygon":
    case "star":
    case "svg":
      return true;

    case "text":
      return measureTextLocalBounds(item) !== null;
    default:
      return false;
  }
}
