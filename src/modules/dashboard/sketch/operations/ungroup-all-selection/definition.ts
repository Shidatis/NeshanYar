import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { getGroupDescendantIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

function buildUngroupAllChange(
  context: OperationContext,
): SketchDocumentChange | null {
  const items = context.document.items;
  const selected = new Set(context.selectedIds);

  const rootGroups = items.filter(
    (item) => selected.has(item.id) && item.type === "group",
  );

  if (rootGroups.length === 0) return null;

  const removedIds = new Set<string>();

  for (const group of rootGroups) {
    removedIds.add(group.id);

    for (const descendantId of getGroupDescendantIds(items, group.id)) {
      const descendant = items.find((item) => item.id === descendantId);

      if (descendant?.type === "group") {
        removedIds.add(descendant.id);
      }
    }
  }

  const byId = new Map(items.map((item) => [item.id, item] as const));

  const resolveParent = (
    parentId: string | null | undefined,
  ): string | null => {
    let current = parentId ?? null;
    const visited = new Set<string>();

    while (current && removedIds.has(current)) {
      if (visited.has(current)) return null;

      visited.add(current);
      current = byId.get(current)?.parentId ?? null;
    }

    return current;
  };

  const updates: SketchItem[] = items
    .filter(
      (item) =>
        !removedIds.has(item.id) &&
        item.parentId != null &&
        removedIds.has(item.parentId),
    )
    .map((item) => ({
      ...item,
      parentId: resolveParent(item.parentId),
    }));

  return {
    remove: [...removedIds],
    update: updates,
  };
}

export const ungroupAllSelectionOperation: OperationDefinition = {
  id: "ungroup-all-selection",
  label: "خارج کردن از تمام گروه‌ها",

  canExecute(context) {
    return buildUngroupAllChange(context) !== null;
  },

  buildChange(context) {
    return buildUngroupAllChange(context);
  },
};
