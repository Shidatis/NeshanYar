import { hitTestDocument } from "../../domain/hitTesting/hitTestDocument";
import type { Point, SketchDocument, Rect, SketchItem } from "../../domain/documents";
import type { OperationDefinition, OperationContext } from "../../registry/OperationRegistry.types";
import { getOutermostGroupId, getSelectionRoots, getRenderableSelectionIds } from "../../domain/groups/groupTree";
import { resolveSketchGeometryBounds, isGeometryBoundsSupported } from "../../domain/transform/sketchBoundsResolver";
import { unionBounds } from "../../domain/transform/bounds";

export const alignmentCommands = [
  { id: "left", key: "L", label: "تراز چپ" },
  { id: "right", key: "R", label: "تراز راست" },
  { id: "top", key: "T", label: "تراز بالا" },
  { id: "bottom", key: "B", label: "تراز پایین" },
  { id: "center-x", key: "C", label: "مرکز افقی" },
  { id: "center-y", key: "E", label: "مرکز عمودی" },
  { id: "page", key: "P", label: "مرکز صفحه" },
] as const;
export type Alignment = typeof alignmentCommands[number]["id"];
function isAlignment(value: unknown): value is Alignment {
  return alignmentCommands.some(command => command.id === value);
}
// A single selection may use the hovered object as its reference without
// changing the actual selection. Multiple selections keep their last anchor.
export function alignmentSelectionIds(
  document: SketchDocument, selectedIds: readonly string[], mode: Alignment,
  pointer: Point | undefined, zoom: number,
): string[] {
  const ids = [...selectedIds];
  if (!pointer || mode === "page" || ids.length !== 1) return ids;
  const root = getOutermostGroupId(document.items, ids[0]);
  const excluded = new Set(getRenderableSelectionIds(document.items, [root]));
  const hit = hitTestDocument({
    ...document, items: document.items.filter(item => !excluded.has(item.id)),
  }, pointer, zoom);
  if (hit) ids.push(getOutermostGroupId(document.items, hit.id));
  return ids;
}

function targets(context: OperationContext) {
  const { document, selectedIds } = context;
  const roots = new Map(getSelectionRoots(document.items, selectedIds).map(item => [item.id, item]));
  return [...new Set(selectedIds)].flatMap(id => {
    if (!roots.has(id)) return [];
    const ids = new Set(getRenderableSelectionIds(document.items, [id]));
    const items = document.items.filter(item => ids.has(item.id));
    if (!items.length || items.some(item => !isGeometryBoundsSupported(item))) return [];
    const bounds = unionBounds(items.map(resolveSketchGeometryBounds));
    return bounds ? [{ items, bounds }] : [];
  });
}
function point(bounds: Rect, mode: Alignment) {
  return {
    x: mode === "left" ? bounds.x : mode === "right" ? bounds.x + bounds.width : bounds.x + bounds.width / 2,
    y: mode === "top" ? bounds.y : mode === "bottom" ? bounds.y + bounds.height : bounds.y + bounds.height / 2,
  };
}
export const alignSelectionOperation: OperationDefinition = {
  id: "align-selection",
  label: "تراز اشیا",
  canExecute(context, mode) {
    return isAlignment(mode) && targets(context).length >= (mode === "page" ? 1 : 2);
  },
  buildChange(context, mode) {
    if (!isAlignment(mode)) return null;
    const selected = targets(context);
    if (selected.length < (mode === "page" ? 1 : 2)) return null;
    const updates: SketchItem[] = [];
    const reference = mode === "page"
      ? { x: 0, y: 0, ...context.document.page }
      : selected[selected.length - 1].bounds;
    const destination = point(reference, mode);
    const groupBounds = mode === "page" ? unionBounds(selected.map(target => target.bounds))! : null;
    for (const target of mode === "page" ? selected : selected.slice(0, -1)) {
      const origin = point(groupBounds ?? target.bounds, mode);
      const dx = mode === "top" || mode === "bottom" || mode === "center-y" ? 0 : destination.x - origin.x;
      const dy = mode === "left" || mode === "right" || mode === "center-x" ? 0 : destination.y - origin.y;
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
      if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) continue;
      for (const item of target.items) updates.push({
        ...item,
        transform: { ...item.transform, e: item.transform.e + dx, f: item.transform.f + dy },
      });
    }
    return updates.length ? { update: updates } : null;
  },
};
