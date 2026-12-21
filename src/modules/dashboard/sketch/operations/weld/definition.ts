import type { SketchDocumentChange } from "../../domain/documents";

import type {
  OperationContext,
  OperationDefinition,
} from "../../registry/OperationRegistry.types";

import type { WeldResult } from "../../commands/weld/designNextWeld";

export function canWeldSelection(context: OperationContext): boolean {
  if (!context.selectedIds.length) {
    return false;
  }

  return context.selectedIds.every((id) => {
    const item = context.document.items.find(
      (candidate) => candidate.id === id,
    );

    return (
      !!item &&
      item.visible &&
      !item.parentId &&
      item.type !== "text" &&
      item.type !== "group"
    );
  });
}

function isPayload(value: unknown): value is WeldResult {
  if (!value || typeof value !== "object") {
    return false;
  }

  const payload = value as WeldResult;

  return (
    Array.isArray(payload.sourceIds) &&
    payload.sourceIds.length > 0 &&
    payload.sourceIds.every((id) => typeof id === "string") &&
    !!payload.item &&
    payload.item.type === "svg" &&
    typeof payload.item.id === "string" &&
    typeof payload.item.markup === "string" &&
    Number.isInteger(payload.index) &&
    payload.index >= 0
  );
}

export const weldOperation: OperationDefinition = {
  id: "weld",

  label: "جوش دادن",

  canExecute(context) {
    return canWeldSelection(context);
  },

  buildChange(context, payload): SketchDocumentChange | null {
    if (!canWeldSelection(context) || !isPayload(payload)) {
      return null;
    }

    const selected = new Set(context.selectedIds);

    const sourceIds = new Set(payload.sourceIds);

    if (
      sourceIds.size !== selected.size ||
      !payload.sourceIds.every((id) => selected.has(id))
    ) {
      return null;
    }

    const duplicateId = context.document.items.some(
      (item) => item.id === payload.item.id && !sourceIds.has(item.id),
    );

    if (duplicateId) {
      return null;
    }

    return {
      remove: [...sourceIds],

      add: [
        {
          item: payload.item,

          index: payload.index,
        },
      ],
    };
  },
};
