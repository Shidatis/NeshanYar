import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import { getOutermostGroupId } from "@/modules/dashboard/sketch/domain/groups/groupTree";
export interface CanvasSelectionActions {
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
): string | null {
  const hit = hitTestDocument(document, point, zoom);

  if (hit) {
    const selectedId = deepSelect
      ? hit.id
      : getOutermostGroupId(document.items, hit.id);

    actions.selectItems([selectedId], shiftKey ? "toggle" : "replace");

    return selectedId;
  }
  if (!shiftKey) {
    actions.clearSelection();
  }
  return null;
}
