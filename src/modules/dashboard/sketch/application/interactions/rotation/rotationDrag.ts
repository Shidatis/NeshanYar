import {
  type ItemId,
  type Point,
  type Rect,
  type SketchDocument,
  type SketchDocumentChange,
  applyDocumentChange,
} from "@/modules/dashboard/sketch/domain/documents";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

import { calculateRotation } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationGeometry";

const registry = createSketchOperationRegistry();

export interface RotationDrag {
  readonly initialDocument: SketchDocument;
  readonly selectedIds: readonly ItemId[];
  readonly initialBounds: Rect;
  readonly startPoint: Point;
  readonly center: Point;
}

function isValidPoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

/**
 * Captures the original rotation state.
 *
 * The pivot and bounds stay fixed
 * throughout the entire drag.
 */
export function beginRotationDrag(
  document: SketchDocument,
  selectedIds: readonly ItemId[],
  startPoint: Point,
): RotationDrag | null {
  if (selectedIds.length === 0 || !isValidPoint(startPoint)) {
    return null;
  }

  const bounds = getSelectionGeometryBounds(
    document,
    selectedIds,
    resolveSketchGeometryBounds,
  );

  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    return null;
  }

  const center = {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  };

  // Rotation is undefined when the
  // starting pointer is at the pivot.
  if (Math.hypot(startPoint.x - center.x, startPoint.y - center.y) < 1e-9) {
    return null;
  }

  return {
    initialDocument: document,
    selectedIds: [...selectedIds],
    initialBounds: { ...bounds },
    startPoint: { ...startPoint },
    center,
  };
}

/**
 * Builds one atomic rotation change
 * relative to the original document.
 *
 * Does not commit history.
 */
export function getRotationDragChange(
  drag: RotationDrag,
  currentPoint: Point,
): SketchDocumentChange | null {
  const rotation = calculateRotation(
    drag.initialBounds,
    drag.startPoint,
    currentPoint,
  );

  if (!rotation) {
    return null;
  }

  return registry.buildChange(
    "rotate-selection",
    {
      document: drag.initialDocument,
      selectedIds: [...drag.selectedIds],
    },
    {
      center: drag.center,
      angleDegrees: rotation.angleDegrees,
    },
  );
}

/**
 * Creates a temporary rotated document.
 *
 * Every preview is calculated from
 * the original drag state.
 *
 * DocumentStore and History are untouched.
 */
export function getRotationDragPreview(
  drag: RotationDrag,
  currentPoint: Point,
): SketchDocument {
  const change = getRotationDragChange(drag, currentPoint);

  if (!change) {
    return drag.initialDocument;
  }

  return applyDocumentChange(drag.initialDocument, change);
}
