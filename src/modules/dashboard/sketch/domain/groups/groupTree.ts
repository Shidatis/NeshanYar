import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";

/** A hit inside a selected subgroup drags that subgroup, not its parent. */
export function selectionPath(items: readonly SketchItem[], leaf: string) {
  const byId = new Map(items.map(item => [item.id, item]));
  const path = [leaf];
  let parent = byId.get(leaf)?.parentId;
  while (parent && !path.includes(parent) && byId.get(parent)?.type === "group") {
    path.push(parent);
    parent = byId.get(parent)?.parentId;
  }
  return path.reverse();
}

export function getGroupDescendantIds(
  items: readonly SketchItem[],
  groupId: string,
): string[] {
  const children = new Map<string, string[]>();

  for (const item of items) {
    if (item.parentId == null) continue;

    const list = children.get(item.parentId) ?? [];
    list.push(item.id);
    children.set(item.parentId, list);
  }

  const result: string[] = [];
  const visited = new Set<string>([groupId]);
  const pending = [...(children.get(groupId) ?? [])];

  while (pending.length > 0) {
    const id = pending.pop()!;

    if (visited.has(id)) continue;
    visited.add(id);
    result.push(id);

    pending.push(...(children.get(id) ?? []));
  }

  return result;
}

/**
 * Expands selected groups to all their descendants.
 * Group nodes themselves are included.
 */
export function expandGroupSelection(
  items: readonly SketchItem[],
  selectedIds: readonly string[],
): string[] {
  const byId = new Map(items.map((item) => [item.id, item] as const));

  const result = new Set<string>();

  for (const id of selectedIds) {
    const item = byId.get(id);
    if (!item) continue;

    result.add(id);

    if (item.type === "group") {
      for (const childId of getGroupDescendantIds(items, id)) {
        result.add(childId);
      }
    }
  }

  return items.filter((item) => result.has(item.id)).map((item) => item.id);
}

/**
 * Returns the outermost group containing an item.
 * Used for ordinary Canvas selection.
 */
export function getOutermostGroupId(
  items: readonly SketchItem[],
  itemId: string,
): string {
  const byId = new Map(items.map((item) => [item.id, item] as const));

  let current = byId.get(itemId);
  if (!current) return itemId;

  const visited = new Set<string>([itemId]);

  while (current.parentId != null) {
    const parent = byId.get(current.parentId);

    if (!parent || parent.type !== "group" || visited.has(parent.id)) {
      break;
    }

    visited.add(parent.id);
    current = parent;
  }

  return current.id;
}

/**
 * Returns selected items whose ancestor is not also selected.
 */
export function getSelectionRoots(
  items: readonly SketchItem[],
  selectedIds: readonly string[],
): SketchItem[] {
  const selected = new Set(selectedIds);
  const byId = new Map(items.map((item) => [item.id, item] as const));

  return items.filter((item) => {
    if (!selected.has(item.id)) return false;

    let parentId = item.parentId ?? null;
    const visited = new Set<string>([item.id]);

    while (parentId != null) {
      if (selected.has(parentId)) return false;
      if (visited.has(parentId)) return false;

      visited.add(parentId);
      parentId = byId.get(parentId)?.parentId ?? null;
    }

    return true;
  });
}
/**
 * Returns renderable items affected by a selection.
 * Group containers are excluded because their transform
 * is not applied to their children in E-44.
 */
export function getRenderableSelectionIds(
  items: readonly SketchItem[],
  selectedIds: readonly string[],
): string[] {
  const expanded = new Set(expandGroupSelection(items, selectedIds));
  const isVisible = createItemVisibilityResolver(items);

  return items
    .filter(
      (item) =>
        expanded.has(item.id) && item.type !== "group" && isVisible(item.id),
    )
    .map((item) => item.id);
}
/**
 * An item is effectively visible only when it and
 * all its ancestor groups are visible.
 */
export function isItemEffectivelyVisible(
  items: readonly SketchItem[],
  itemId: string,
): boolean {
  return createItemVisibilityResolver(items)(itemId);
}

/** Build the item index once when checking a whole document for rendering. */
export function createItemVisibilityResolver(items: readonly SketchItem[]) {
  const byId = new Map(items.map((item) => [item.id, item] as const));

  return (itemId: string): boolean => {
    const visited = new Set<string>();
    let current = byId.get(itemId);

    if (!current) return false;

    while (current) {
      if (visited.has(current.id)) return false;
      visited.add(current.id);

      if (current.visible === false) return false;

      const parentId = current.parentId;
      if (parentId == null) return true;

      const parent = byId.get(parentId);
      if (!parent || parent.type !== "group") return false;

      current = parent;
    }

    return false;
  };
}
