import { isRectIntersecting } from "../marquee/marqueeGeometry";
import type { Point, SketchDocument } from "../../../domain/documents";
import type { Alignment } from "../../../operations/align-selection/definition";
import { getOutermostGroupId, getRenderableSelectionIds, isItemEffectivelyVisible } from "../../../domain/groups/groupTree";
import { hitTestDocument } from "../../../domain/hitTesting/hitTestDocument";
import { isGeometryBoundsSupported, resolveSketchGeometryBounds } from "../../../domain/transform/sketchBoundsResolver";
import { unionBounds } from "../../../domain/transform/bounds";

/** Align the moving selection as one bounding box, excluding it from hit testing. */
export function alignMovingSelection(document: SketchDocument, ids: readonly string[], pointer: Point, delta: Point, mode: Alignment, zoom: number): Point | null {
  if (mode === "page" || ![pointer.x, pointer.y, delta.x, delta.y].every(Number.isFinite)) return null;
  const movingIds = new Set(getRenderableSelectionIds(document.items, ids));
  const moving = document.items.filter(item => movingIds.has(item.id));
  if (moving.some(item => !isGeometryBoundsSupported(item))) return null;
  const movedBounds = moving.map(item => {
    const bounds = resolveSketchGeometryBounds(item);
    return { ...bounds, x: bounds.x + delta.x, y: bounds.y + delta.y };
  });
  const candidates = document.items.filter(item => {
    if (!isGeometryBoundsSupported(item) || !isItemEffectivelyVisible(document.items, item.id)) return false;
    const root = getOutermostGroupId(document.items, item.id);
    return !getRenderableSelectionIds(document.items, [root]).some(id => movingIds.has(id));
  });
  const hit = hitTestDocument({ ...document, items: candidates }, pointer, zoom)
    ?? [...candidates].reverse().find(item => {
      const bounds = resolveSketchGeometryBounds(item);
      return movedBounds.some(moved => isRectIntersecting(moved, bounds));
    });
  if (!hit) return null;
  const referenceIds = new Set(getRenderableSelectionIds(document.items, [getOutermostGroupId(document.items, hit.id)]));
  if ([...referenceIds].some(id => movingIds.has(id))) return null;

  const reference = document.items.filter(item => referenceIds.has(item.id));
  if ([...moving, ...reference].some(item => !isGeometryBoundsSupported(item))) return null;
  const a = unionBounds(moving.map(resolveSketchGeometryBounds));
  const b = unionBounds(reference.map(resolveSketchGeometryBounds));
  if (!a || !b) return null;
  switch (mode) {
    case "left": return { ...delta, x: b.x - a.x };
    case "right": return { ...delta, x: b.x + b.width - a.x - a.width };
    case "center-x": return { ...delta, x: b.x + b.width / 2 - a.x - a.width / 2 };
    case "top": return { ...delta, y: b.y - a.y };
    case "bottom": return { ...delta, y: b.y + b.height - a.y - a.height };
    case "center-y": return { ...delta, y: b.y + b.height / 2 - a.y - a.height / 2 };
  }
}
