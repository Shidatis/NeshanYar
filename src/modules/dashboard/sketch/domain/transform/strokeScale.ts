import type { Matrix2D, Stroke } from "../documents";

/**
 * DesignNext stroke model (geometry/designs-export.js canvasStrokeToSvgUserUnits /
 * exportUserStrokeToPx): the stroke width is converted to the object's user
 * units with the X ratio only (box.width / viewBox.width) and then scaled by the
 * object transform together with the geometry. After a non-uniform stretch the
 * painted thickness is therefore anisotropic, identically on the DesignNext
 * canvas and in its SVG export.
 *
 * The Sketch export adapter (commands/export/designNextAdapter.ts, C-4-F-2)
 * gives every item a DesignNext box of width k = hypot(a, b); this helper is the
 * same k so the canvas paints exactly the exported thickness.
 */
export function designNextStrokeScale(transform: Matrix2D): number {
  const k = Math.hypot(transform.a, transform.b);
  return Number.isFinite(k) && k > 1e-9 ? k : 1;
}

/** Normal stroke width in the item's LOCAL units (scaled by its transform). */
export function localStrokeWidth(width: number, transform: Matrix2D): number {
  return width / designNextStrokeScale(transform);
}

/** True when the stroke is painted in local units (normal), false for hairline. */
export function isLocalStroke(stroke: Pick<Stroke, "mode"> | null | undefined): boolean {
  return !!stroke && stroke.mode !== "hairline";
}
