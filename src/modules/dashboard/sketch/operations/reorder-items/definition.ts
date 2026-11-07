import type { SketchDocumentChange } from "@/modules/dashboard/sketch/domain/documents";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

/**
 * `ids` = full order of ALL document items,
 * bottom layer first, top layer last.
 */
export type ReorderItemsPayload = {
  ids: string[];
};

function resolveNextOrder(
  context: OperationContext,
  payload: unknown,
): string[] | null {
  if (!payload || typeof payload !== "object") return null;

  const ids = (payload as { ids?: unknown }).ids;

  if (!Array.isArray(ids)) return null;
  if (!ids.every((id): id is string => typeof id === "string")) return null;

  const current = context.document.items.map((item) => item.id);
  const currentSet = new Set(current);

  // Exact permutation: same length, unique, no foreign ids.
  if (
    ids.length !== current.length ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !currentSet.has(id))
  ) {
    return null;
  }

  // Unchanged order: no-op.
  if (ids.every((id, index) => id === current[index])) return null;

  return [...ids];
}

/**
 * Changes layer order only. Items themselves are not rebuilt.
 * Pure: no React / Zustand dependency.
 */
export const reorderItemsOperation: OperationDefinition = {
  id: "reorder-items",
  label: "Reorder Items",

  canExecute(context, payload) {
    return resolveNextOrder(context, payload) !== null;
  },

  buildChange(context, payload): SketchDocumentChange | null {
    const nextIds = resolveNextOrder(context, payload);
    if (!nextIds) return null;

    return { reorder: nextIds };
  },
};
