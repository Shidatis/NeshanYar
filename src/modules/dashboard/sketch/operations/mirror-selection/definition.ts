import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  applyWorldTransform,
  getSelectionGeometryBounds,
  scaleMatrixAround,
} from "@/modules/dashboard/sketch/domain/transform";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

type MirrorPayload = {
  axis: "horizontal" | "vertical";
};

function isMirrorPayload(value: unknown): value is MirrorPayload {
  if (!value || typeof value !== "object") return false;

  const axis = (value as { axis?: unknown }).axis;

  return axis === "horizontal" || axis === "vertical";
}

function buildMirrorChange(
  context: OperationContext,
  payload: unknown,
): SketchDocumentChange | null {
  if (!isMirrorPayload(payload)) return null;

  const ids = getRenderableSelectionIds(
    context.document.items,
    context.selectedIds,
  );

  if (ids.length === 0) return null;

  const bounds = getSelectionGeometryBounds(
    context.document,
    ids,
    resolveSketchGeometryBounds,
  );

  if (!bounds) return null;

  const center = {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  };

  const sx = payload.axis === "horizontal" ? -1 : 1;
  const sy = payload.axis === "vertical" ? -1 : 1;

  const reflection = scaleMatrixAround(center, sx, sy);
  const selected = new Set(ids);

  const updates: SketchItem[] = context.document.items
    .filter((item) => selected.has(item.id))
    .map((item) => ({
      ...item,
      // Let the geometric transform determine the rotation
      // after reflection; do not retain a stale cached angle.
      rotationDegrees: undefined,
      transform: applyWorldTransform(item.transform, reflection),
    }));

  return { update: updates };
}

export const mirrorSelectionOperation: OperationDefinition = {
  id: "mirror-selection",
  label: "آینه‌سازی انتخاب",

  canExecute(context, payload) {
    return buildMirrorChange(context, payload) !== null;
  },

  buildChange(context, payload) {
    return buildMirrorChange(context, payload);
  },
};
