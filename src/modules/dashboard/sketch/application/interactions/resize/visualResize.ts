import {
  applyDocumentChange,
  type Rect,
  type SketchDocument,
  type SketchDocumentChange,
} from "../../../domain/documents";
import {
  getSelectionGeometryBounds,
  type GeometryBoundsResolver,
} from "../../../domain/transform/bounds";
import {
  createResizeSelectionOperation,
  getResizeAnchorPoint,
  isProportionalScale,
  type ResizeSelectionPayload,
} from "../../../operations/resize-selection/definition";

/** Upper bound (document units) of the visual-resize fitting tolerance. */
export const VISUAL_RESIZE_MAX_TOLERANCE = 0.05;

/** Fit the painted envelope, including fixed-width hairlines / text outlines.
 * Work from the original snapshot on every move. Font-size resizing keeps its
 * existing proportional contract; translation then pins the visual anchor.
 */
export function buildVisualResizeChange(
  document: SketchDocument,
  selectedIds: readonly string[],
  initial: Rect,
  resolve: GeometryBoundsResolver,
  payload: ResizeSelectionPayload,
  tolerance = 0.01,
): SketchDocumentChange | null {
  // The caller passes half a CSS pixel in document units (0.5 / zoom); at low
  // zoom that is coarser than the document precision, so cap it.
  tolerance = Math.min(tolerance, VISUAL_RESIZE_MAX_TOLERANCE);
  const operation = createResizeSelectionOperation(resolve);
  let sx = payload.targetWidth / initial.width;
  let sy = payload.targetHeight / initial.height;
  const uniform = isProportionalScale(sx, sy);
  const anchorName = payload.anchor ?? "center";
  const fixed = getResizeAnchorPoint(initial, anchorName);
  let previous = { sx: 1, sy: 1, width: initial.width, height: initial.height };
  let change: SketchDocumentChange | null = null;
  let bounds: Rect | null = null;
  let jacobian: [number, number, number, number] | null = null;
  let stepFrom = previous;
  for (let iteration = 0; iteration < 8; iteration++) {
    change = operation.buildChange(
      { document, selectedIds },
      {
        ...payload,
        targetWidth: initial.width * sx,
        targetHeight: initial.height * sy,
      },
    );
    if (!change) return null;
    bounds = getSelectionGeometryBounds(
      applyDocumentChange(document, change),
      selectedIds,
      resolve,
    );
    if (!bounds) return null;
    const ex = payload.targetWidth - bounds.width,
      ey = payload.targetHeight - bounds.height;
    if (Math.max(Math.abs(ex), Math.abs(ey)) <= tolerance) break;
    // The scale moved but the measured envelope did not (raster-measured
    // bounds below their pixel precision): further lookups cannot refine it.
    if (
      (sx !== previous.sx || sy !== previous.sy) &&
      bounds.width === previous.width &&
      bounds.height === previous.height
    )
      break;
    const dx =
      Math.abs(sx - previous.sx) > 1e-9
        ? (bounds.width - previous.width) / (sx - previous.sx)
        : initial.width;
    const dy =
      Math.abs(sy - previous.sy) > 1e-9
        ? (bounds.height - previous.height) / (sy - previous.sy)
        : initial.height;
    previous = { sx, sy, width: bounds.width, height: bounds.height };
    if (uniform) {
      // A fixed outline can change the visual aspect ratio. Preserve glyph
      // proportions and project the pointer target onto the uniform size path.
      const delta = (ex * dx + ey * dy) / (dx * dx + dy * dy);
      if (
        !Number.isFinite(delta) ||
        Math.abs(delta) * Math.max(Math.abs(dx), Math.abs(dy)) <= tolerance
      )
        break;
      sx = sy = Math.max(1e-6, sx + delta);
    } else {
      // Rotated items, and outlines that scale with the object (DesignNext
      // stroke model), couple width and height: refine a full 2x2 secant
      // Jacobian (Broyden) instead of two independent 1D secants.
      if (!jacobian) {
        jacobian = [dx > 1e-9 ? dx : initial.width, 0, 0, dy > 1e-9 ? dy : initial.height];
      } else {
        const ds0 = sx - stepFrom.sx,
          ds1 = sy - stepFrom.sy;
        const norm = ds0 * ds0 + ds1 * ds1;
        if (norm > 1e-18) {
          const r0 = bounds.width - stepFrom.width - (jacobian[0] * ds0 + jacobian[1] * ds1);
          const r1 = bounds.height - stepFrom.height - (jacobian[2] * ds0 + jacobian[3] * ds1);
          jacobian = [
            jacobian[0] + (r0 * ds0) / norm,
            jacobian[1] + (r0 * ds1) / norm,
            jacobian[2] + (r1 * ds0) / norm,
            jacobian[3] + (r1 * ds1) / norm,
          ];
        }
      }
      stepFrom = { sx, sy, width: bounds.width, height: bounds.height };
      const [j00, j01, j10, j11] = jacobian;
      const det = j00 * j11 - j01 * j10;
      const stepX = (ex * j11 - ey * j01) / det;
      const stepY = (ey * j00 - ex * j10) / det;
      if (
        Math.abs(det) > 1e-9 * Math.max(1, Math.abs(j00 * j11)) &&
        Number.isFinite(stepX) &&
        Number.isFinite(stepY)
      ) {
        sx = Math.max(1e-6, sx + stepX);
        sy = Math.max(1e-6, sy + stepY);
      } else {
        if (dx > 1e-9) sx = Math.max(1e-6, sx + ex / dx);
        if (dy > 1e-9) sy = Math.max(1e-6, sy + ey / dy);
      }
    }
  }
  if (!change || !bounds) return null;
  const actual = getResizeAnchorPoint(bounds, anchorName);
  return {
    ...change,
    update: change.update?.map((item) => ({
      ...item,
      transform: {
        ...item.transform,
        e: item.transform.e + fixed.x - actual.x,
        f: item.transform.f + fixed.y - actual.y,
      },
    })),
  };
}
