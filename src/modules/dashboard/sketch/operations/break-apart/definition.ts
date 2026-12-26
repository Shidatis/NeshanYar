import type {
  ImportedSvgItem,
  SketchDocumentChange,
} from "../../domain/documents";
import { isItemEffectivelyVisible } from "../../domain/groups/groupTree";

import type {
  OperationContext,
  OperationDefinition,
} from "../../registry/OperationRegistry.types";

export interface BreakApartPayload {
  readonly sourceId: string;
  readonly parts: readonly ImportedSvgItem[];
}

export function getBreakApartTarget(
  context: OperationContext,
): ImportedSvgItem | null {
  if (context.selectedIds.length !== 1) {
    return null;
  }

  const item = context.document.items.find(
    (candidate) => candidate.id === context.selectedIds[0],
  );

  if (
    !item ||
    item.type !== "svg" ||
    !isItemEffectivelyVisible(context.document.items, item.id)
  ) {
    return null;
  }

  return item;
}

function isPayload(value: unknown): value is BreakApartPayload {
  if (!value || typeof value !== "object") {
    return false;
  }

  const payload = value as BreakApartPayload;

  return (
    typeof payload.sourceId === "string" &&
    Array.isArray(payload.parts) &&
    payload.parts.length >= 2 &&
    payload.parts.every(
      (part) =>
        !!part &&
        part.type === "svg" &&
        typeof part.id === "string" &&
        !!part.id &&
        typeof part.markup === "string" &&
        !!part.markup.trim(),
    )
  );
}

function buildChange(
  context: OperationContext,
  payload: unknown,
): SketchDocumentChange | null {
  const target = getBreakApartTarget(context);

  if (!target || !isPayload(payload) || target.id !== payload.sourceId) {
    return null;
  }

  const existingIds = new Set(context.document.items.map((item) => item.id));

  const partIds = payload.parts.map((part) => part.id);

  if (
    new Set(partIds).size !== partIds.length ||
    partIds.some((id) => existingIds.has(id))
  ) {
    return null;
  }

  const index = context.document.items.findIndex(
    (item) => item.id === target.id,
  );

  return {
    remove: [target.id],

    add: payload.parts.map((part, partIndex) => ({
      item: {
        ...part,
        visible: target.visible,
        parentId: target.parentId,
      },

      index: index + partIndex,
    })),
  };
}

export const breakApartOperation: OperationDefinition = {
  id: "break-apart",

  label: "جدا کردن اجزا",

  canExecute(context, payload) {
    const target = getBreakApartTarget(context);

    if (!target) return false;

    if (payload === undefined) {
      return true;
    }

    return buildChange(context, payload) !== null;
  },

  buildChange(context, payload) {
    return buildChange(context, payload);
  },
};
