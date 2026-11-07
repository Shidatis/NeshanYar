import type {
  ItemId,
  Point,
  Rect,
  SketchDocument,
  SketchDocumentChange,
} from "@/modules/dashboard/sketch/domain/documents";

import { applyDocumentChange } from "@/modules/dashboard/sketch/domain/documents";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

import {
  calculateCornerResize,
  type CornerResizeOptions,
} from "./cornerResize";

import { isSideResizeHandle, type ResizeHandle } from "./resizeHandle";

import { calculateSideResize } from "./sideResize";

const registry = createSketchOperationRegistry();

export interface CornerResizeDrag {
  readonly initialDocument: SketchDocument;
  readonly selectedIds: readonly ItemId[];
  readonly initialBounds: Rect;
  readonly handle: ResizeHandle;
}

/**
 * Creates a drag session using the original
 * document and shared selection bounds.
 *
 * No history change is committed.
 */
export function beginCornerResizeDrag(
  document: SketchDocument,
  selectedIds: readonly ItemId[],
  handle: ResizeHandle,
): CornerResizeDrag | null {
  if (selectedIds.length === 0) {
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

  return {
    initialDocument: document,
    selectedIds: [...selectedIds],
    initialBounds: { ...bounds },
    handle,
  };
}

/**
 * Builds a document change relative to
 * the original drag state.
 *
 * Never mutates the document or history.
 */
export function getCornerResizeDragChange(
  drag: CornerResizeDrag,
  pointer: Point,
  options: CornerResizeOptions = {},
): SketchDocumentChange | null {
  const payload = isSideResizeHandle(drag.handle)
    ? calculateSideResize(drag.initialBounds, drag.handle, pointer, options)
    : calculateCornerResize(drag.initialBounds, drag.handle, pointer, options);

  if (!payload) {
    return null;
  }

  return registry.buildChange(
    "resize-selection",
    {
      document: drag.initialDocument,
      selectedIds: drag.selectedIds,
    },
    payload,
  );
}

/**
 * Produces a temporary document for
 * rendering during pointer movement.
 *
 * This does not modify DocumentStore.
 */
export function getCornerResizeDragPreview(
  drag: CornerResizeDrag,
  pointer: Point,
  options: CornerResizeOptions = {},
): SketchDocument {
  const change = getCornerResizeDragChange(drag, pointer, options);

  if (!change) {
    return drag.initialDocument;
  }

  return applyDocumentChange(drag.initialDocument, change);
}
