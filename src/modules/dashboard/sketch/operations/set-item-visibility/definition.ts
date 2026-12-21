import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

export type SetItemVisibilityPayload = {
  id: string;
  visible: boolean;
};

function parsePayload(payload: unknown): SetItemVisibilityPayload | null {
  if (!payload || typeof payload !== "object") return null;

  const value = payload as { id?: unknown; visible?: unknown };

  if (typeof value.id !== "string" || !value.id.trim()) return null;
  if (typeof value.visible !== "boolean") return null;

  return { id: value.id, visible: value.visible };
}

function findTarget(
  context: OperationContext,
  payload: unknown,
): { item: SketchItem; visible: boolean } | null {
  const data = parsePayload(payload);
  if (!data) return null;

  const item = context.document.items.find((item) => item.id === data.id);
  if (!item) return null;

  // No-op: requested state equals current state.
  if (item.visible === data.visible) return null;

  return { item, visible: data.visible };
}

/**
 * Toggles one item's `visible` flag.
 * Only `visible` changes; every other field is preserved.
 * Pure: no React / Zustand dependency.
 */
export const setItemVisibilityOperation: OperationDefinition = {
  id: "set-item-visibility",
  label: "Set Item Visibility",

  canExecute(context, payload) {
    return findTarget(context, payload) !== null;
  },

  buildChange(context, payload): SketchDocumentChange | null {
    const target = findTarget(context, payload);
    if (!target) return null;

    return {
      update: [{ ...target.item, visible: target.visible }],
    };
  },
};
