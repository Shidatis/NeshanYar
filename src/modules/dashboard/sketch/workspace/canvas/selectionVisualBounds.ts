import type { Point, Rect, SketchDocument } from "../../domain/documents";
import { unionBounds } from "../../domain/transform/bounds";
import { isGeometryBoundsSupported } from "../../domain/transform/sketchBoundsResolver";
import { resolveSketchVisualBounds } from "../../domain/transform/sketchVisualBoundsResolver";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";

export function groupDragTarget(
  document: SketchDocument,
  selectedIds: readonly string[] | undefined,
  bounds: Rect | null,
  point: Point,
) {
  if (!bounds || selectedIds?.length !== 1 ||
      point.x < bounds.x || point.x > bounds.x + bounds.width ||
      point.y < bounds.y || point.y > bounds.y + bounds.height) return undefined;
  return document.items.find(item => item.id === selectedIds[0] && item.type === "group")?.id;
}
/** Painted envelope of the current (possibly preview) selection.
 * The displayed handles and pointer gestures use this same envelope.
 * screenScale is the canvas CTM scale, so hairlines stay one CSS pixel.
 */
export function getSelectionVisualBounds(
  document: SketchDocument,
  selectedIds: readonly string[],
  screenScale: number,
): Rect | null {
  const effectiveIds = getRenderableSelectionIds(document.items, selectedIds);

  if (effectiveIds.length === 0) return null;

  const selected = new Set(effectiveIds);
  const items = document.items.filter((item) => selected.has(item.id));
  if (
    items.length !== selected.size ||
    items.some((item) => !item.visible || !isGeometryBoundsSupported(item))
  ) {
    return null;
  }

  const bounds: Rect[] = [];
  for (const item of items) {
    const visual = resolveSketchVisualBounds(item, { zoom: screenScale });
    if (!visual) return null;
    bounds.push(visual);
  }
  return unionBounds(bounds);
}
