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
    actions.selectItems(
      [deepSelect ? hit.id : getOutermostGroupId(document.items, hit.id)],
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
