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

import { calculateRotationAroundPivot } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationGeometry";

import {
  computeSelectionPivot,
  toDocumentPoint,
  type DocumentPoint,
} from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";
const registry = createSketchOperationRegistry();

export interface RotationDrag {
  readonly initialDocument: SketchDocument;
  readonly selectedIds: readonly ItemId[];
  readonly initialBounds: Rect;
  readonly startPoint: Point;
  readonly center: DocumentPoint;
}

function isValidPoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

/**
 * Captures the original rotation state.
 *
 * The pivot and bounds stay fixed
 * throughout the entire drag.
 *
 * T-151: `pivot` is the shared selection pivot (rotationPivot.ts, document
 * coordinates). It is never derived from visual / outline bounds.
 */
export function beginRotationDrag(
  document: SketchDocument,
  selectedIds: readonly ItemId[],
  startPoint: Point,
  // T-151b: named, branded pivot — a bbox / Rect cannot be passed here.
  // Omitted → the shared selection pivot (computeSelectionPivot).
  options?: { readonly pivotDoc: DocumentPoint },
): RotationDrag | null {
  if (selectedIds.length === 0 || !isValidPoint(startPoint)) {
    return null;
  }
  const effectiveIds = getRenderableSelectionIds(document.items, selectedIds);

  if (effectiveIds.length === 0) return null;

  const bounds = getSelectionGeometryBounds(
    document,
    effectiveIds,
    resolveSketchGeometryBounds,
  );

  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    return null;
  }

  const center = options
    ? toDocumentPoint(options.pivotDoc)
    : computeSelectionPivot(document, effectiveIds);

  if (!center) {
    return null;
  }

  // Rotation is undefined when the
  // starting pointer is at the pivot.
  if (Math.hypot(startPoint.x - center.x, startPoint.y - center.y) < 1e-9) {
    return null;
  }

  return {
    initialDocument: document,
    selectedIds: [...effectiveIds],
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
  const rotation = calculateRotationAroundPivot(
    drag.center,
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
