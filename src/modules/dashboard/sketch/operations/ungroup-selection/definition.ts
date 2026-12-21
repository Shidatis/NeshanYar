import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";
import { getGroupDescendantIds } from "../../domain/groups/groupTree";

function buildUngroupChange(
  context: OperationContext,
  all = false,
): SketchDocumentChange | null {
  const items = context.document.items;
  const selectedIds = new Set(context.selectedIds);

  const byId = new Map(items.map((item) => [item.id, item] as const));
  const removedIds = new Set<string>();

  for (const id of selectedIds) {
    const item = byId.get(id);
    if (!item) continue;
    const group = item.type === "group" ? item : byId.get(item.parentId ?? "");
    if (group?.type === "group") removedIds.add(group.id);
  }

  if (removedIds.size === 0) return null;

  if (all) {
    for (const id of [...removedIds]) {
      for (const descendant of getGroupDescendantIds(items, id)) {
        if (byId.get(descendant)?.type === "group") removedIds.add(descendant);
      }
    }
  }

  // Find the first parent that is not being removed.
  const resolveParent = (
    parentId: string | null | undefined,
  ): string | null => {
    let current = parentId ?? null;

    while (current && removedIds.has(current)) {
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

export const ungroupSelectionOperation: OperationDefinition = {
  id: "ungroup-selection",
  label: "خارج کردن از گروه",

  canExecute(context, payload) {
    return (
      buildUngroupChange(
        context,
        (payload as { all?: boolean } | undefined)?.all === true,
      ) !== null
    );
  },

  buildChange(context, payload) {
    return buildUngroupChange(
      context,
      (payload as { all?: boolean } | undefined)?.all === true,
    );
  },
};
