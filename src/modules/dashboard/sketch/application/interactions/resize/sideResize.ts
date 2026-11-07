import type { Point, Rect } from "@/modules/dashboard/sketch/domain/documents";

import type {
  ResizeAnchor,
  ResizeSelectionPayload,
} from "@/modules/dashboard/sketch/operations/resize-selection";

import type { CornerResizeOptions } from "@/modules/dashboard/sketch/application/interactions/resize/cornerResize";

export type SideResizeHandle = "top" | "right" | "bottom" | "left";

const MIN_SCALE = 1e-6;

const OPPOSITE_ANCHORS: Record<SideResizeHandle, ResizeAnchor> = {
  top: "bottom-center",
  right: "middle-left",
  bottom: "top-center",
  left: "middle-right",
};

/**
 * Calculates side-handle resizing.
 *
 * Horizontal handles change width.
 * Vertical handles change height.
 *
 * No document mutation or history changes.
 */
export function calculateSideResize(
  bounds: Rect,
  handle: SideResizeHandle,
  pointer: Point,
  options: CornerResizeOptions = {},
): ResizeSelectionPayload | null {
  const { fromCenter = false, lockAspectRatio = false } = options;

  if (
    ![
      bounds.x,
      bounds.y,
      bounds.width,
      bounds.height,
      pointer.x,
      pointer.y,
    ].every(Number.isFinite) ||
    bounds.width <= 0 ||
    bounds.height <= 0
  ) {
    return null;
  }

  if (!(handle in OPPOSITE_ANCHORS)) {
    return null;
  }

  const right = bounds.x + bounds.width;
  const bottom = bounds.y + bounds.height;

  const centerX = bounds.x + bounds.width / 2;
  const centerY = bounds.y + bounds.height / 2;

  let newWidth = bounds.width;
  let newHeight = bounds.height;

  switch (handle) {
    case "left":
      newWidth = fromCenter ? 2 * (centerX - pointer.x) : right - pointer.x;
      break;

    case "right":
      newWidth = fromCenter ? 2 * (pointer.x - centerX) : pointer.x - bounds.x;
      break;

    case "top":
      newHeight = fromCenter ? 2 * (centerY - pointer.y) : bottom - pointer.y;
      break;

    case "bottom":
      newHeight = fromCenter ? 2 * (pointer.y - centerY) : pointer.y - bounds.y;
      break;
  }

  const horizontal = handle === "left" || handle === "right";

  const scale = horizontal
    ? newWidth / bounds.width
    : newHeight / bounds.height;

  // Prevent zero-size and flipped geometry.
  if (!Number.isFinite(scale) || scale <= MIN_SCALE) {
    return null;
  }

  if (lockAspectRatio) {
    newWidth = bounds.width * scale;
    newHeight = bounds.height * scale;
  }

  if (
    Math.abs(newWidth - bounds.width) < 1e-12 &&
    Math.abs(newHeight - bounds.height) < 1e-12
  ) {
    return null;
  }

  return {
    targetWidth: newWidth,
    targetHeight: newHeight,
    anchor: fromCenter ? "center" : OPPOSITE_ANCHORS[handle],
  };
}
