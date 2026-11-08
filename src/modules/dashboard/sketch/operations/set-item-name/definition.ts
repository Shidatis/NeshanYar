import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

export type SetItemNamePayload = {
  id: string;
  name: string;
};

function findTarget(
  context: OperationContext,
  payload: unknown,
): { item: SketchItem; name: string } | null {
  if (!payload || typeof payload !== "object") return null;

  const value = payload as { id?: unknown; name?: unknown };

  if (typeof value.id !== "string" || !value.id.trim()) return null;
  // Empty string is allowed; Layers shows a type-based fallback.
  if (typeof value.name !== "string") return null;

  const item = context.document.items.find((item) => item.id === value.id);
  if (!item) return null;

  // No-op: same name. An unnamed item and "" are both "no name".
  if ((item.name ?? "") === value.name) return null;

  return { item, name: value.name };
}

/**
 * Renames one item. Only `name` changes; id, type, transform,
 * rotationDegrees, visible, fill, stroke etc. are preserved.
 * Pure: no React / Zustand dependency.
 */
export const setItemNameOperation: OperationDefinition = {
  id: "set-item-name",
  label: "Set Item Name",

  canExecute(context, payload) {
    return findTarget(context, payload) !== null;
  },

  buildChange(context, payload): SketchDocumentChange | null {
    const target = findTarget(context, payload);
    if (!target) return null;

    return { update: [{ ...target.item, name: target.name }] };
  },
};
