import type { Rect } from "@/modules/dashboard/sketch/domain/documents";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { ResizeCornerHandle } from "@/modules/dashboard/sketch/operations/resize-selection";

interface SelectionBoundsOverlayProps {
  bounds: Rect | null;
  onHandlePointerDown?: (
    handle: ResizeCornerHandle,
    event: ReactPointerEvent<SVGRectElement>,
  ) => void;
}

const HANDLE_SIZE = 8;
const SELECTION_COLOR = "#0C9E9E";

export default function SelectionBoundsOverlay({
  bounds,
  onHandlePointerDown,
}: SelectionBoundsOverlayProps) {
  if (!bounds) {
    return null;
  }

  const { x, y, width, height } = bounds;

  const handles = [
    { id: "top-left", x, y },
    { id: "top-right", x: x + width, y },
    { id: "bottom-left", x, y: y + height },
    {
      id: "bottom-right",
      x: x + width,
      y: y + height,
    },
  ] as const;

  return (
    <g data-selection-overlay pointerEvents="none">
      <rect
        data-selection-bounds
        x={x}
        y={y}
        width={width}
        height={height}
        fill="none"
        stroke={SELECTION_COLOR}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />

      {handles.map((handle) => (
        <rect
          key={handle.id}
          data-resize-handle={handle.id}
          x={handle.x - HANDLE_SIZE / 2}
          y={handle.y - HANDLE_SIZE / 2}
          width={HANDLE_SIZE}
          height={HANDLE_SIZE}
          fill="#ffffff"
          stroke={SELECTION_COLOR}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          pointerEvents="all"
          onPointerDown={(event) => {
            if (event.button !== 0) {
              return;
            }
            event.stopPropagation();
            onHandlePointerDown?.(handle.id, event);
          }}
        />
      ))}
    </g>
  );
}
