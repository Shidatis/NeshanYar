import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { getSketchElementMeta } from "@/modules/dashboard/sketch/utils/SketchElementMeta";

/**
 * Pure helpers for the Layers panel.
 *
 * Document data comes only from session.documentStore,
 * selection/tool only from session.editorStore.
 */

export function getLayerName(item: SketchItem): string {
  const name = typeof item.name === "string" ? item.name.trim() : "";

  if (name) return name;

  return getSketchElementMeta(String(item.type ?? ""), "layer").label;
}

/**
 * Canvas order is bottom -> top; Layers show top -> bottom.
 */
export function getLayerList(
  items: readonly SketchItem[],
  search: string,
): SketchItem[] {
  const query = search.trim().toLowerCase();
  const reversed = [...items].reverse();

  if (!query) return reversed;

  return reversed.filter((item) =>
    getLayerName(item).toLowerCase().includes(query),
  );
}

/**
 * Converts a React Aria selection change into one
 * Editor Store update. Never keeps a parallel selection.
 *
 * - "all" selects every currently visible (filtered) layer.
 * - Existing order of still-selected ids is preserved,
 *   newly selected ids are appended in list order.
 */
export function applyLayerSelectionChange(
  session: SketchSession,
  keys: "all" | Iterable<string | number>,
  visibleIds: readonly string[],
): void {
  const editor = session.editorStore.getState();

  const incoming =
    keys === "all" ? [...visibleIds] : [...keys].map((key) => String(key));

  const incomingSet = new Set(incoming);

  if (incomingSet.size === 0) {
    editor.clearSelection();
    return;
  }

  const kept = editor.selectedIds.filter((id) => incomingSet.has(id));
  const keptSet = new Set(kept);
  const added = incoming.filter((id) => !keptSet.has(id));

  editor.selectItems([...kept, ...added], "replace");
  session.editorStore.getState().setActiveTool("select");
}

export type BlankPointerInput = {
  isListElement: boolean;
  clientX: number;
  clientY: number;
  rect: { left: number; top: number };
  clientLeft: number;
  clientTop: number;
  clientWidth: number;
  clientHeight: number;
};

/**
 * True only for a pointer press on the list element itself,
 * inside its content box (excludes the scrollbar, which in RTL
 * sits on the left and is included in clientLeft).
 */
export function isBlankListPointer(input: BlankPointerInput): boolean {
  if (!input.isListElement) return false;

  const left = input.rect.left + input.clientLeft;
  const top = input.rect.top + input.clientTop;

  return (
    input.clientX >= left &&
    input.clientX < left + input.clientWidth &&
    input.clientY >= top &&
    input.clientY < top + input.clientHeight
  );
}
