import type { ResizeCornerHandle } from "@/modules/dashboard/sketch/operations/resize-selection";

import type { SideResizeHandle } from "./sideResize";

export type ResizeHandle = ResizeCornerHandle | SideResizeHandle;

export function isSideResizeHandle(
  handle: ResizeHandle,
): handle is SideResizeHandle {
  return (
    handle === "top" ||
    handle === "right" ||
    handle === "bottom" ||
    handle === "left"
  );
}
