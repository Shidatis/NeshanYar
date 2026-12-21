import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

function getSelectedExistingIds(context: OperationContext): string[] {
  const { items } = context.document;
  const byId = new Map(items.map(item => [item.id, item]));
  const children = new Map<string, string[]>();
  for (const item of items) {
    if (!item.parentId || byId.get(item.parentId)?.type !== "group") continue;
    const siblings = children.get(item.parentId) ?? [];
    siblings.push(item.id);
    children.set(item.parentId, siblings);
  }

  // A marquee selects leaves, while the layer list can select whole subtrees.
  // Visit each removed node once, including parents losing their last child.
  const removed = new Set(context.selectedIds);
  const removedCounts = new Map<string, number>();
  for (const id of removed) {
    for (const child of children.get(id) ?? []) removed.add(child);
    const parent = byId.get(id)?.parentId;
    if (!parent || removed.has(parent)) continue;
    const count = (removedCounts.get(parent) ?? 0) + 1;
    removedCounts.set(parent, count);
    if (count === children.get(parent)?.length) removed.add(parent);
  }
  return items.filter(item => removed.has(item.id)).map(item => item.id);
}

export const deleteSelectionOperation: OperationDefinition = {
  id: "delete-selection",
  label: "حذف انتخاب‌ها",

  canExecute: (context) => {
    return getSelectedExistingIds(context).length > 0;
  },

  buildChange: (context) => {
    const ids = getSelectedExistingIds(context);

    if (ids.length === 0) {
      return null;
    }

    return {
      remove: ids,
    };
  },
};
