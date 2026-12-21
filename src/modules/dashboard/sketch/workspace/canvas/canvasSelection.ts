import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { hitTestDocument, hitTestItem } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import { createItemVisibilityResolver, getOutermostGroupId, selectionPath } from "../../domain/groups/groupTree";
export interface CanvasSelectionActions {
  selectedIds?: readonly string[];
  selectItems(ids: string[], mode?: "replace" | "add" | "toggle"): void;
  clearSelection(): void;
}

/**
 * Selects the topmost item under a
 * document-space point.
 *
 * Clears selection when nothing is hit.
 */
export function selectAtDocumentPoint(
  document: SketchDocument,
  point: Point,
  actions: CanvasSelectionActions,
  shiftKey = false,
  zoom = 1,
  deepSelect = false,
  cycle = false,
): string | null {
  const selected = actions.selectedIds ?? [];
  if (cycle) {
    const visible = createItemVisibilityResolver(document.items);
    const hits = document.items.filter(item => visible(item.id) && hitTestItem(item, point, zoom)).reverse();
    const ids = [...new Set(hits.map(item => deepSelect ? item.id : getOutermostGroupId(document.items, item.id)))];
    if (ids.length) {
      const current = ids.findIndex(id => selected.includes(id));
      const id = ids[(current + 1) % ids.length];
      actions.selectItems([id], shiftKey ? "toggle" : "replace");
      return id;
    }
    return null;
  }
  const hit = hitTestDocument(document, point, zoom);

  if (hit) {
    const path = selectionPath(document.items, hit.id);
    const current = path.findIndex(id => selected.includes(id));
    const index = deepSelect ? Math.min(path.length - 1, Math.max(1, current + 1)) : 0;
    actions.selectItems(
      [path[index]],
      shiftKey ? "toggle" : "replace",
    );

    return hit.id;
  }
  if (!shiftKey) {
    actions.clearSelection();
  }
  return null;
}

/** Select visible top-level items, including those outside the drawing page. */
export function selectAllCanvasItems(
  document: SketchDocument,
  actions: CanvasSelectionActions,
): void {
  actions.selectItems(
    document.items
      .filter((item) => item.visible && !item.parentId)
      .map((item) => item.id),
    "replace",
  );
}
