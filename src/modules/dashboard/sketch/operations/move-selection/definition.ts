import type { SketchDocumentChange } from "@/modules/dashboard/sketch/domain/documents";

import type { OperationDefinition } from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

import {
  previewMoveSelection,
  type MoveDelta,
} from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionGeometry";

function parseMovePayload(payload: unknown): MoveDelta | null {
  if (payload === null || typeof payload !== "object") {
    return null;
  }

  const value = payload as Partial<MoveDelta>;

  if (
    typeof value.dx !== "number" ||
    typeof value.dy !== "number" ||
    !Number.isFinite(value.dx) ||
    !Number.isFinite(value.dy) ||
    (value.dx === 0 && value.dy === 0)
  ) {
    return null;
  }

  return {
    dx: value.dx,
    dy: value.dy,
  };
}

export const moveSelectionOperation: OperationDefinition = {
  id: "move-selection",
  label: "Move Selection",

  canExecute(context, payload) {
    const delta = parseMovePayload(payload);

    if (!delta) {
      return false;
    }

    const selectedIds = new Set(context.selectedIds);

    return context.document.items.some(
      (item) => selectedIds.has(item.id) && item.visible !== false,
    );
  },

  buildChange(context, payload): SketchDocumentChange | null {
    if (!this.canExecute(context, payload)) {
      return null;
    }

    const delta = parseMovePayload(payload);

    if (!delta) {
      return null;
    }

    const selectedIds = new Set(context.selectedIds);

    const movableIds = context.document.items
      .filter((item) => selectedIds.has(item.id) && item.visible !== false)
      .map((item) => item.id);

    const preview = previewMoveSelection(context.document, movableIds, delta);

    const updates = preview.items.filter(
      (item, index) => item !== context.document.items[index],
    );

    if (updates.length === 0) {
      return null;
    }

    return {
      update: updates,
    };
  },
};
