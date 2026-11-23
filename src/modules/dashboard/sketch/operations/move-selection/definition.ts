import type { SketchDocumentChange } from "@/modules/dashboard/sketch/domain/documents";

import type { OperationDefinition } from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

import {
  previewMoveSelection,
  type MoveDelta,
} from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionGeometry";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";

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

    return (
      getRenderableSelectionIds(context.document.items, context.selectedIds)
        .length > 0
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

    const movableIds = getRenderableSelectionIds(
      context.document.items,
      context.selectedIds,
    );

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
