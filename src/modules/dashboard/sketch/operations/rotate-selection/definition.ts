import type { SketchDocumentChange } from "@/modules/dashboard/sketch/domain/documents";

import type { OperationDefinition } from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

import type { RotationResult } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationGeometry";

import { previewRotateSelection } from "@/modules/dashboard/sketch/application/interactions/rotation/rotateSelectionGeomtry";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";
function parseRotationPayload(payload: unknown): RotationResult | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const value = payload as {
    center?: unknown;
    angleDegrees?: unknown;
  };

  if (
    !value.center ||
    typeof value.center !== "object" ||
    typeof value.angleDegrees !== "number"
  ) {
    return null;
  }

  const center = value.center as {
    x?: unknown;
    y?: unknown;
  };

  if (
    typeof center.x !== "number" ||
    typeof center.y !== "number" ||
    !Number.isFinite(center.x) ||
    !Number.isFinite(center.y) ||
    !Number.isFinite(value.angleDegrees)
  ) {
    return null;
  }

  // Full rotations are no-ops.
  const angleDegrees = value.angleDegrees % 360;

  if (Math.abs(angleDegrees) < 1e-10) {
    return null;
  }

  return {
    center: {
      x: center.x,
      y: center.y,
    },
    angleDegrees,
  };
}

export const rotateSelectionOperation: OperationDefinition = {
  id: "rotate-selection",
  label: "Rotate Selection",

  canExecute(context, payload) {
    const rotation = parseRotationPayload(payload);

    if (!rotation) {
      return false;
    }

    const selectedIds = new Set(
      getRenderableSelectionIds(context.document.items, context.selectedIds),
    );

    return context.document.items.some(
      (item) =>
        selectedIds.has(item.id) &&
        Object.values(item.transform).every(Number.isFinite),
    );
  },

  buildChange(context, payload): SketchDocumentChange | null {
    if (!this.canExecute(context, payload)) {
      return null;
    }

    const rotation = parseRotationPayload(payload);

    if (!rotation) {
      return null;
    }

    const preview = previewRotateSelection(
      context.document,
      context.selectedIds,
      rotation,
    );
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
