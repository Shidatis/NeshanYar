import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  calculateMoveDelta,
  previewMoveSelection,
  type MoveDelta,
} from "./moveSelectionGeometry";

export interface MoveSelectionDrag {
  readonly initialDocument: SketchDocument;
  readonly selectedIds: readonly string[];
  readonly startPoint: Point;
}

function isValidPoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

/**
 * Begin a move session.
 *
 * Does not modify the document or history.
 */
export function beginMoveSelectionDrag(
  document: SketchDocument,
  selectedIds: readonly string[],
  startPoint: Point,
): MoveSelectionDrag | null {
  if (selectedIds.length === 0 || !isValidPoint(startPoint)) {
    return null;
  }

  const selectedSet = new Set(selectedIds);

  const existingIds = document.items
    .filter((item) => selectedSet.has(item.id) && item.visible !== false)
    .map((item) => item.id);

  if (existingIds.length === 0) {
    return null;
  }

  return {
    initialDocument: document,
    selectedIds: existingIds,
    startPoint: { ...startPoint },
  };
}

/**
 * Calculate the total movement from
 * the original pointer position.
 */
export function getMoveSelectionDragDelta(
  drag: MoveSelectionDrag,
  currentPoint: Point,
): MoveDelta | null {
  return calculateMoveDelta(drag.startPoint, currentPoint);
}

/**
 * Produce a preview from the ORIGINAL document.
 *
 * No cumulative movement.
 * No DocumentStore update.
 * No history entry.
 */
export function getMoveSelectionDragPreview(
  drag: MoveSelectionDrag,
  currentPoint: Point,
): SketchDocument {
  const delta = getMoveSelectionDragDelta(drag, currentPoint);

  return previewMoveSelection(drag.initialDocument, drag.selectedIds, delta);
}
