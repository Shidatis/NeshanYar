import type { Point, SketchItem } from "../../domain/documents";
import { unionBounds } from "../../domain/transform/bounds";
import { isGeometryBoundsSupported, resolveSketchGeometryBounds } from "../../domain/transform/sketchBoundsResolver";

/** One document-space translation for the entire copied selection. */
export function getPasteTranslation(items: readonly SketchItem[], target: Point): Point | null {
  if (!Number.isFinite(target.x) || !Number.isFinite(target.y)) return null;
  const shapes = items.filter(item => item.type !== "group");
  if (!shapes.length || !shapes.every(isGeometryBoundsSupported)) return null;
  const bounds = unionBounds(shapes.map(resolveSketchGeometryBounds));
  if (!bounds) return null;
  return { x: target.x - (bounds.x + bounds.width / 2), y: target.y - (bounds.y + bounds.height / 2) };
}
