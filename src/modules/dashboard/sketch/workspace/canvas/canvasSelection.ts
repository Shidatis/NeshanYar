import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";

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
): string | null {
  const hit = hitTestDocument(document, point);

  if (hit) {
    actions.selectItems([hit.id], shiftKey ? "toggle" : "replace");
    return hit.id;
  }
  if (!shiftKey) {
    actions.clearSelection();
  }
  return null;
}
