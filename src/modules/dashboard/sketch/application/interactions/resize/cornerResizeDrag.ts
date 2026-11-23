import type {
  ItemId,
  Point,
  Rect,
  SketchDocument,
  SketchDocumentChange,
} from "@/modules/dashboard/sketch/domain/documents";
import { applyDocumentChange } from "@/modules/dashboard/sketch/domain/documents";
import {
  getSelectionGeometryBounds,
  type GeometryBoundsResolver,
} from "@/modules/dashboard/sketch/domain/transform/bounds";
import { buildVisualResizeChange } from "./visualResize";
import {
  getResizeAnchorPoint,
  type ResizeAnchor,
} from "@/modules/dashboard/sketch/operations/resize-selection/definition";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import {
  calculateCornerResize,
  type CornerResizeOptions,
} from "./cornerResize";
import { isSideResizeHandle, type ResizeHandle } from "./resizeHandle";
import { calculateSideResize } from "./sideResize";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";

const registry = createSketchOperationRegistry();

export interface CornerResizeDrag {
  readonly initialDocument: SketchDocument;
  readonly selectedIds: readonly ItemId[];
  readonly initialBounds: Rect;
  readonly handle: ResizeHandle;
  readonly visualResolver?: GeometryBoundsResolver;
  readonly pointerOffset?: Point;
  /** Stop fitting once the error is below the measurement's pixel precision. */
  readonly visualTolerance?: number;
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
  visualResolver?: GeometryBoundsResolver,
  startPoint?: Point,
  visualTolerance?: number,
): CornerResizeDrag | null {
  const effectiveIds = getRenderableSelectionIds(document.items, selectedIds);

  if (effectiveIds.length === 0) {
    return null;
  }

  const bounds = getSelectionGeometryBounds(
    document,
    effectiveIds,
    visualResolver ?? resolveSketchGeometryBounds,
  );

  if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
    return null;
  }

  const sideAnchors: Partial<Record<ResizeHandle, ResizeAnchor>> = {
    top: "top-center",
    bottom: "bottom-center",
    left: "middle-left",
    right: "middle-right",
  };
  const handlePoint = getResizeAnchorPoint(
    bounds,
    sideAnchors[handle] ?? (handle as ResizeAnchor),
  );
  return {
    initialDocument: document,
    selectedIds: [...effectiveIds],
    initialBounds: { ...bounds },
    handle,
    visualResolver,
    visualTolerance,
    pointerOffset: startPoint
      ? { x: startPoint.x - handlePoint.x, y: startPoint.y - handlePoint.y }
      : undefined,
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
  pointer = {
    x: pointer.x - (drag.pointerOffset?.x ?? 0),
    y: pointer.y - (drag.pointerOffset?.y ?? 0),
  };
  const payload = isSideResizeHandle(drag.handle)
    ? calculateSideResize(drag.initialBounds, drag.handle, pointer, options)
    : calculateCornerResize(drag.initialBounds, drag.handle, pointer, options);

  if (!payload) {
    return null;
  }

  if (drag.visualResolver) {
    return buildVisualResizeChange(
      drag.initialDocument,
      drag.selectedIds,
      drag.initialBounds,
      drag.visualResolver,
      payload,
      drag.visualTolerance,
    );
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
