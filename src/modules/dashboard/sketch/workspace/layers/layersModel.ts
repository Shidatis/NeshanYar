import { getSelectionRoots } from "../../domain/groups/groupTree";
import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { getSketchElementMeta } from "@/modules/dashboard/sketch/utils/SketchElementMeta";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

// Same module-level registry pattern as interactions/move, rotation, resize.
const registry = createSketchOperationRegistry();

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
 * - Hidden items (visible === false) are never selected from Layers,
 *   so they cannot become an active (invalid) transform target.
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

  const hiddenIds = new Set(
    session.documentStore
      .getState()
      .getDocument()
      .items.filter((item) => item.visible === false)
      .map((item) => item.id),
  );

  const incomingSet = new Set(incoming.filter((id) => !hiddenIds.has(id)));

  if (incomingSet.size === 0) {
    editor.clearSelection();
    return;
  }

  const kept = editor.selectedIds.filter((id) => incomingSet.has(id));
  const keptSet = new Set(kept);
  const added = [...incomingSet].filter((id) => !keptSet.has(id));

  editor.selectItems(
    [...kept, ...added],
    "replace",
    keys === "all" ? { styleOwner: "first" } : {},
  );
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

/**
 * Shows / hides one item through the registered
 * "set-item-visibility" operation (one history entry).
 *
 * Hiding also removes the id from the editor selection
 * (other selected ids are kept). Selection is not part of
 * document history, so no extra history entry is created.
 *
 * Returns true when the document changed.
 */
export function setLayerVisibility(
  session: SketchSession,
  id: string,
  visible: boolean,
): boolean {
  const document = session.documentStore.getState().getDocument();
  const editor = session.editorStore.getState();

  const change = registry.buildChange(
    "set-item-visibility",
    { document, selectedIds: editor.selectedIds },
    { id, visible },
  );

  if (!change) return false;

  session.documentStore
    .getState()
    .applyChange(change, visible ? "لایه نمایش داده شد" : "لایه مخفی شد");

  if (!visible) {
    const current = session.editorStore.getState();

    if (current.selectedIds.includes(id)) {
      const remaining = current.selectedIds.filter(
        (selectedId) => selectedId !== id,
      );

      if (remaining.length === 0) {
        current.clearSelection();
      } else {
        current.selectItems(remaining, "replace");
      }
    }
  }

  return true;
}

export type LayerDropPosition = "before" | "after";

/**
 * Pure reorder calculation from a Layers drop.
 *
 * @param documentIds full current document order (bottom -> top)
 * @param draggedIds  dragged layer ids (any order)
 * @param targetId    drop target layer id
 * @param position    before / after the target, in Layers (top -> bottom) terms
 * @returns next full document order (bottom -> top), or null for
 *          invalid input, self drop or unchanged order.
 *
 * Algorithm: work on the Layers order (reverse of document), remove the
 * dragged ids (keeping their relative Layers order), insert them before /
 * after the target, then reverse back to document order.
 */
export function computeLayerReorder(
  documentIds: readonly string[],
  draggedIds: readonly string[],
  targetId: string,
  position: string,
): string[] | null {
  if (position !== "before" && position !== "after") return null;
  if (draggedIds.length === 0) return null;

  const all = new Set(documentIds);
  if (all.size !== documentIds.length) return null;

  const dragged = new Set(draggedIds);
  if (dragged.size !== draggedIds.length) return null;
  if (draggedIds.some((id) => !all.has(id))) return null;
  if (!all.has(targetId)) return null;

  // Dropping onto / next to itself inside the dragged group.
  if (dragged.has(targetId)) return null;

  const ui = [...documentIds].reverse();
  const moving = ui.filter((id) => dragged.has(id));
  const rest = ui.filter((id) => !dragged.has(id));

  const targetIndex = rest.indexOf(targetId);
  const insertAt = position === "before" ? targetIndex : targetIndex + 1;

  const nextUi = [
    ...rest.slice(0, insertAt),
    ...moving,
    ...rest.slice(insertAt),
  ];

  const next = nextUi.reverse();

  if (next.every((id, index) => id === documentIds[index])) return null;

  return next;
}

/**
 * Applies a Layers drop through the registered "reorder-items"
 * operation: one atomic change, one history entry.
 * Selection is not touched.
 */
export function reorderLayers(
  session: SketchSession,
  draggedIds: readonly string[],
  targetId: string,
  position: string,
): boolean {
  const document = session.documentStore.getState().getDocument();

  const items = document.items;
  const byId = new Map(items.map(item => [item.id, item]));
  if (new Set(draggedIds).size !== draggedIds.length ||
      draggedIds.some(id => !byId.has(id))) return false;

  // A row represents its entire subtree. Resolve a drop on an expanded
  // descendant to the sibling that contains it, without changing parents.
  const roots = getSelectionRoots(items, draggedIds);
  if (!roots.length) return false;
  const parent = roots[0].parentId ?? null;
  if (roots.some(item => (item.parentId ?? null) !== parent)) return false;
  let target = byId.get(targetId);
  const seen = new Set<string>();
  while (target && (target.parentId ?? null) !== parent) {
    if (!target.parentId || seen.has(target.id)) return false;
    seen.add(target.id);
    target = byId.get(target.parentId);
  }
  if (!target) return false;

  const children = new Map<string | null, string[]>();
  for (const item of items) {
    const key = item.parentId ?? null;
    const siblings = children.get(key) ?? [];
    siblings.push(item.id);
    children.set(key, siblings);
  }
  const reordered = computeLayerReorder(
    children.get(parent) ?? [],
    roots.map(item => item.id),
    target.id,
    position,
  );
  if (!reordered) return false;
  children.set(parent, reordered);

  // The canvas paints leaves in document order. Keep each group's children
  // together immediately before their container, including nested groups.
  const next: string[] = [];
  function appendSubtree(id: string) {
    children.get(id)?.forEach(appendSubtree);
    next.push(id);
  }
  children.get(null)?.forEach(appendSubtree);

  const change = registry.buildChange(
    "reorder-items",
    { document, selectedIds: session.editorStore.getState().selectedIds },
    { ids: next },
  );

  if (!change) return false;

  session.documentStore
    .getState()
    .applyChange(change, "ترتیب لایه‌ها تغییر کرد");
  return true;
}

/** Reorder is only allowed on the full (unfiltered) list. */
export function isReorderEnabled(search: string): boolean {
  return search.trim() === "";
}
