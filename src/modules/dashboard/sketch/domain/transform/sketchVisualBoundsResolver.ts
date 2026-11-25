import { isEditableVectorItem } from "@/modules/dashboard/sketch/domain/documents";
import { IDENTITY_MATRIX, type Rect, type SketchItem } from "../documents";
import { parametricVertexProviders } from "../shapes";
import { getParagraphFrame, measureTextLocalBounds } from "../text/textMetrics";
import type {
  ParametricVertexProviders,
  TextLocalBoundsProvider,
} from "./shapeBoundsResolver";
import { resolveSvgBounds } from "./svgBounds";
import {
  expandVisualBounds,
  transformedStrokedEllipseBounds,
  transformedStrokedVertexBounds,
  transformedVisualRect,
  visualStrokeRadius,
  type VisualBoundsOptions,
} from "./visualBounds";

/** Shape geometry plus rendered stroke; not a paint/visibility hit test.
 * In the browser text uses measured glyph paint. The non-browser fallback
 * uses the text layout envelope / paragraph frame. Empty text returns null.
 */
export type VisualBoundsResolver = (
  item: SketchItem,
  options: VisualBoundsOptions,
) => Rect | null;

/** Installed by the browser: measures painted glyphs, including actual joins. */
let textPaintBounds: VisualBoundsResolver | null = null;
export function setTextPaintBoundsMeasurer(
  measure: VisualBoundsResolver | null,
): void {
  textPaintBounds = measure;
}

export function createSketchVisualBoundsResolver(
  providers: ParametricVertexProviders = parametricVertexProviders,
  textLocalBounds: TextLocalBoundsProvider = measureTextLocalBounds,
): VisualBoundsResolver {
  return (item, options) => {
    if (item.type === "svg") {
  const bounds = resolveSvgBounds(item);

  if (!isEditableVectorItem(item)) {
    return bounds;
  }

  if (item.clipFrame) {
    return bounds;
  }

  const radius = visualStrokeRadius(
    item.stroke,
    options,
  );

  if (!radius) return bounds;

  const reach =
    item.stroke?.join === "miter"
      ? radius * item.stroke.miterLimit
      : radius;

  return expandVisualBounds(
    bounds,
    reach,
  );
}
    if (!("stroke" in item)) {
      throw new Error(`Unsupported visual geometry: ${item.type}`);
    }
    const radius = visualStrokeRadius(item.stroke, options);
    switch (item.type) {
      case "rectangle": {
        const { width, height } = item.size;
        if (
          !Number.isFinite(width) ||
          !Number.isFinite(height) ||
          width <= 0 ||
          height <= 0
        ) {
          throw new Error("Invalid geometry size");
        }
        return transformedStrokedVertexBounds(
          [
            { x: 0, y: 0 },
            { x: width, y: 0 },
            { x: width, y: height },
            { x: 0, y: height },
          ],
          item.transform,
          item.stroke,
          options,
        );
      }
      case "ellipse":
        return transformedStrokedEllipseBounds(
          item.size,
          item.transform,
          item.stroke,
          options,
        );
      case "polygon":
        return transformedStrokedVertexBounds(
          providers.polygon(item),
          item.transform,
          item.stroke,
          options,
        );
      case "star":
        return transformedStrokedVertexBounds(
          providers.star(item),
          item.transform,
          item.stroke,
          options,
        );
      case "text": {
        const painted = textPaintBounds?.(item, options);
        if (painted) return painted;
        const local = textLocalBounds(item);
        if (!local) return null;
        const frame = getParagraphFrame(item);
        if (frame)
          return transformedVisualRect(
            { x: 0, y: 0, ...frame },
            item.transform,
          );
        const bounds = transformedVisualRect(local, item.transform);
        const matrix =
          item.stroke?.mode === "hairline" ? IDENTITY_MATRIX : item.transform;
        // Glyph paths are unavailable: bound all possible joins conservatively.
        // Non-browser fallback. A miter limit is a cap at individual joins,
        // not padding to add around the whole text box.
        const reach = radius;
        return expandVisualBounds(
          bounds,
          reach * Math.hypot(matrix.a, matrix.c),
          reach * Math.hypot(matrix.b, matrix.d),
        );
      }
      default:
        throw new Error(`Unsupported visual geometry: ${item.type}`);
    }
  };
}

export const resolveSketchVisualBounds = createSketchVisualBoundsResolver();
