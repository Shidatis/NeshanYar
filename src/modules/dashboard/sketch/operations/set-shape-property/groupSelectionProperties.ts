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

import { getRenderableSelectionIds } from "../../domain/groups/groupTree";
import { isGeometryBoundsSupported } from "../../domain/transform/sketchBoundsResolver";

export function isGroupSelection(document: SketchDocument, ids: readonly string[]) {
  return ids.length > 1 || (ids.length === 1 &&
    document.items.some(item => item.id === ids[0] && item.type === "group"));
}

export type GroupProperty = "width" | "height" | "rotation";

export interface GroupPropertyPayload {
  property: GroupProperty;
  value: number;
  lockAspectRatio?: boolean;
}

const resizeOperation = createResizeSelectionOperation(
  resolveSketchGeometryBounds,
);

function getGroupItems(
  document: SketchDocument,
  selectedIds: readonly string[],
): SketchItem[] | null {
  if (
    !isGroupSelection(document, selectedIds) ||
    new Set(selectedIds).size !== selectedIds.length
  ) {
    return null;
  }

  const byId = new Map(document.items.map((item) => [item.id, item] as const));

  if (selectedIds.some(id => !byId.get(id)?.visible)) return null;
  const items: SketchItem[] = [];

  for (const id of getRenderableSelectionIds(document.items, selectedIds)) {
    const item = byId.get(id);

    if (
      !item ||
      !item.visible ||
      !isGeometryBoundsSupported(item) ||
      !Object.values(item.transform).every(Number.isFinite)
    ) {
      return null;
    }

    items.push(item);
  }

  return items.length ? items : null;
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
      items.map(item => item.id),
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
