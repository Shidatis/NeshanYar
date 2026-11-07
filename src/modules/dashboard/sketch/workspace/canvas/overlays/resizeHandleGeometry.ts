import type { Rect } from "@/modules/dashboard/sketch/domain/documents";

import type { ResizeHandle } from "@/modules/dashboard/sketch/application/interactions/resize/resizeHandle";

export interface ResizeHandlePoint {
  id: ResizeHandle;
  x: number;
  y: number;
}

/**
 * Returns the eight resize handle positions
 * for a shared selection bounding box.
 *
 * Pure function:
 * - Does not modify bounds
 * - Does not modify items
 * - Does not affect history
 */
export function getResizeHandlePoints(bounds: Rect): ResizeHandlePoint[] {
  const { x, y, width, height } = bounds;

  if (
    ![x, y, width, height].every(Number.isFinite) ||
    width <= 0 ||
    height <= 0
  ) {
    return [];
  }

  const right = x + width;
  const bottom = y + height;
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  return [
    { id: "top-left", x, y },
    { id: "top", x: centerX, y },
    { id: "top-right", x: right, y },

    { id: "left", x, y: centerY },
    { id: "right", x: right, y: centerY },

    { id: "bottom-left", x, y: bottom },
    { id: "bottom", x: centerX, y: bottom },
    { id: "bottom-right", x: right, y: bottom },
  ];
}
