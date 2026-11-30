import type {
  SketchDocument,
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type { OperationContext } from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { createResizeSelectionOperation } from "@/modules/dashboard/sketch/operations/resize-selection/definition";

import { rotateTransformAroundPoint } from "@/modules/dashboard/sketch/application/interactions/rotation/rotateSelectionGeomtry";
import {
  editorDeltaToSvgDelta,
  getItemEditorRotation,
  normalizeEditorAngle,
} from "@/modules/dashboard/sketch/application/interactions/rotation/rotationAngle";

type EditableItem = Extract<
  SketchItem,
  { type: "rectangle" | "ellipse" | "polygon" | "star" }
>;

export type GroupProperty = "width" | "height" | "rotation";

export interface GroupPropertyPayload {
  property: GroupProperty;
  value: number;
  lockAspectRatio?: boolean;
}

const resizeOperation = createResizeSelectionOperation(
  resolveSketchGeometryBounds,
);

function isEditableItem(item: SketchItem): item is EditableItem {
  return (
    item.type === "rectangle" ||
    item.type === "ellipse" ||
    item.type === "polygon" ||
    item.type === "star"
  );
}

function getGroupItems(
  document: SketchDocument,
  selectedIds: readonly string[],
): EditableItem[] | null {
  if (
    selectedIds.length < 2 ||
    new Set(selectedIds).size !== selectedIds.length
  ) {
    return null;
  }

  const byId = new Map(document.items.map((item) => [item.id, item] as const));

  const items: EditableItem[] = [];

  for (const id of selectedIds) {
    const item = byId.get(id);

    if (
      !item ||
      !item.visible ||
      !isEditableItem(item) ||
      !Object.values(item.transform).every(Number.isFinite)
    ) {
      return null;
    }

    items.push(item);
  }

  return items;
}

export function getGroupSelectionProperties(
  document: SketchDocument,
  selectedIds: readonly string[],
) {
  const items = getGroupItems(document, selectedIds);

  if (!items) return null;

  try {
    // Same world-space bounds as SketchWorkspace.
    const bounds = getSelectionGeometryBounds(
      document,
      selectedIds,
      resolveSketchGeometryBounds,
    );

    if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
      return null;
    }

    // Group rotation = max semantic editor angle
    // (same rule as selectionRotationState).
    const rotation = Math.max(...items.map(getItemEditorRotation));

    return {
      bounds,
      width: bounds.width,
      height: bounds.height,
      rotation,
    };
  } catch {
    return null;
  }
}

function shortestAngleDelta(target: number, current: number): number {
  return ((((target - current + 180) % 360) + 360) % 360) - 180;
}

export function buildGroupShapePropertyChange(
  context: OperationContext,
  payload: GroupPropertyPayload,
): SketchDocumentChange | null {
  const { document, selectedIds } = context;

  const items = getGroupItems(document, selectedIds);

  const properties = getGroupSelectionProperties(document, selectedIds);

  if (!items || !properties || !Number.isFinite(payload.value)) {
    return null;
  }

  const { bounds } = properties;

  const center = {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  };

  // Rotation keeps its existing angle-input semantics.
  // Pivot is the actual shared bounding-box center.
  if (payload.property === "rotation") {
    const delta = shortestAngleDelta(payload.value, properties.rotation);

    if (Math.abs(delta) < 1e-10) {
      return null;
    }

    return {
      update: items.map((item) => ({
        ...item,
        rotationDegrees: normalizeEditorAngle(
          getItemEditorRotation(item) + delta,
        ),
        transform: rotateTransformAroundPoint(
          item.transform,
          center,
          editorDeltaToSvgDelta(delta),
        ),
      })),
    };
  }

  if (payload.property !== "width" && payload.property !== "height") {
    return null;
  }

  if (payload.value <= 0) {
    return null;
  }

  const ratio = payload.value / properties[payload.property];
  // A locked resize scales both dimensions around the same center.
  const targetWidth =
    payload.lockAspectRatio ? properties.width * ratio : payload.property === "width" ? payload.value : properties.width;

  const targetHeight =
    payload.lockAspectRatio ? properties.height * ratio : payload.property === "height" ? payload.value : properties.height;

  // Reuse the same operation used for Canvas Resize.
  return resizeOperation.buildChange(context, {
    targetWidth,
    targetHeight,
    anchor: "center",
  });
}
