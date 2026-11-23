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
  const operation = createResizeSelectionOperation(resolve);
  let sx = payload.targetWidth / initial.width;
  let sy = payload.targetHeight / initial.height;
  const uniform = isProportionalScale(sx, sy);
  const anchorName = payload.anchor ?? "center";
  const fixed = getResizeAnchorPoint(initial, anchorName);
  let previous = { sx: 1, sy: 1, width: initial.width, height: initial.height };
  let change: SketchDocumentChange | null = null;
  let bounds: Rect | null = null;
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
      if (dx > 1e-9) sx = Math.max(1e-6, sx + ex / dx);
      if (dy > 1e-9) sy = Math.max(1e-6, sy + ey / dy);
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
