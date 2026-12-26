import styles from "./SelectionBoundsOverlay.module.css";
import type { Point, Rect } from "@/modules/dashboard/sketch/domain/documents";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { ResizeHandle } from "@/modules/dashboard/sketch/application/interactions/resize/resizeHandle";
import { getResizeHandlePoints } from "./resizeHandleGeometry";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import { getHandleDocumentSize } from "./handleScreenGeometry";

interface SelectionBoundsOverlayProps {
  bounds: Rect | null;
  /**
   * T-151: rotation pivot in document coordinates, supplied independently
   * of `bounds` (the bbox may change while rotating; the pivot must not).
   * Falls back to the bbox center only when no pivot is supplied.
   */
  pivot?: Point | null;
  onHandlePointerDown?: (
    handle: ResizeHandle,
    event: ReactPointerEvent<SVGRectElement>,
  ) => void;
  mode?: SelectionTransformMode;
  onRotationHandlePointerDown?: (
    event: ReactPointerEvent<SVGCircleElement>,
  ) => void;
  screenScale?: number;
  /**
   * E-41-D-2-Fix: Hand / Space / quick pan. Handles show the canvas pan
   * cursor (inherited grab / grabbing) instead of resize / rotate cursors.
   */
  panMode?: boolean;
}

const HANDLE_SIZE = 8;
const SELECTION_COLOR = "#808080";
const ROTATION_HANDLE_ANGLES: Partial<Record<ResizeHandle, number>> = {
  "top-left": 0,
  "top-right": 90,
  "bottom-right": 180,
  "bottom-left": 270,
};
export const HANDLE_CURSORS = {
  "top-left": "nwse-resize",
  top: "ns-resize",
  "top-right": "nesw-resize",

  left: "ew-resize",
  right: "ew-resize",

  "bottom-left": "nesw-resize",
  bottom: "ns-resize",
  "bottom-right": "nwse-resize",
} as const satisfies Record<ResizeHandle, string>;

export function getResizeCursor(
  handle: ResizeHandle | null,
): string | undefined {
  return handle ? HANDLE_CURSORS[handle] : undefined;
}

export default function SelectionBoundsOverlay({
  bounds,
  pivot = null,
  onHandlePointerDown,
  mode = "resize",
  onRotationHandlePointerDown,
  screenScale = 1,
  panMode = false,
}: SelectionBoundsOverlayProps) {
  if (!bounds) {
    return null;
  }

  const handleSize = getHandleDocumentSize(HANDLE_SIZE, screenScale);

  // Cap adjacent targets at their spacing on small selections.
  const touchHandleSize = Math.max(
    handleSize,
    Math.min(
      getHandleDocumentSize(44, screenScale),
      bounds.width / 2,
      bounds.height / 2,
    ),
  );

  const arrowScale = getHandleDocumentSize(1, screenScale);

  const pivotOuterRadius = getHandleDocumentSize(7, screenScale);

  const pivotInnerRadius = getHandleDocumentSize(2.5, screenScale);

  const { x, y, width, height } = bounds;
  const handles = getResizeHandlePoints(bounds);
  const pivotX = pivot ? pivot.x : x + width / 2;
  const pivotY = pivot ? pivot.y : y + height / 2;
  const cornerHandles = handles.filter(
    (handle) =>
      handle.id === "top-left" ||
      handle.id === "top-right" ||
      handle.id === "bottom-left" ||
      handle.id === "bottom-right",
  );
  return (
    <g data-selection-overlay pointerEvents="none">
      <rect
        data-selection-bounds
        x={x}
        y={y}
        width={width}
        height={height}
        fill="none"
        stroke="none"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />

      {mode === "resize" &&
        handles.map((handle) => (
          <g key={handle.id}>
            <rect
              className={styles.touchResizeTarget}
              data-touch-resize-handle={handle.id}
              x={handle.x - touchHandleSize / 2}
              y={handle.y - touchHandleSize / 2}
              width={touchHandleSize}
              height={touchHandleSize}
              fill="transparent"
              pointerEvents="all"
              onPointerDown={(event) => {
                if (event.pointerType !== "touch") return;
                event.stopPropagation();
                if (!event.isPrimary) return;
                onHandlePointerDown?.(handle.id, event);
              }}
            />
            <rect
              data-resize-handle={handle.id}
              x={handle.x - handleSize / 2}
              y={handle.y - handleSize / 2}
              width={handleSize}
              height={handleSize}
              fill="#ffffff"
              stroke={SELECTION_COLOR}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              pointerEvents="all"
              style={{
                mixBlendMode: "difference",
                cursor: panMode ? "inherit" : getResizeCursor(handle.id),
              }}
              onPointerDown={(event) => {
                if (event.pointerType === "touch" && !event.isPrimary) {
                  event.stopPropagation();
                  return;
                }
                if (event.button !== 0) return;

                event.stopPropagation();

                onHandlePointerDown?.(handle.id, event);
              }}
            />
          </g>
        ))}

      {mode === "rotate" && (
        <>
          {/* Four rotation handles */}
          {cornerHandles.map((handle) => {
            const angle = ROTATION_HANDLE_ANGLES[handle.id];

            if (angle === undefined) {
              return null;
            }

            return (
              <g
                key={handle.id}
                data-rotation-handle={handle.id}
                transform={`translate(${handle.x} ${handle.y}) rotate(${angle}) scale(${arrowScale})`}
                pointerEvents="none"
              >
                <path
                  d="
                    M -20 -6
                    A 14 14 0 0 1 -6 -20
                    M -11 -25
                    L -6 -20
                    L -11 -15
                  "
                  fill="none"
                  stroke="#fff"
                  style={{ mixBlendMode: "difference" }}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                <circle
                  className={styles.rotationTarget}
                  data-rotation-hit-target={handle.id}
                  cx={-13}
                  cy={-13}
                  r={13}
                  fill="transparent"
                  pointerEvents="all"
                  style={{ cursor: panMode ? "inherit" : "grab" }}
                  onPointerDown={(event) => {
                    if (event.pointerType === "touch" && !event.isPrimary) {
                      event.stopPropagation();
                      return;
                    }
                    if (event.button !== 0) return;

                    event.stopPropagation();
                    onRotationHandlePointerDown?.(event);
                  }}
                />
              </g>
            );
          })}

          {/* Rotation pivot */}
          <g data-rotation-center pointerEvents="none">
            {/* Outer pivot circle */}
            <circle
              data-rotation-pivot
              cx={pivotX}
              cy={pivotY}
              r={pivotOuterRadius}
              fill="#FFFFFF"
              stroke="#1F2937"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />

            {/* Inner pivot dot */}
            <circle
              cx={pivotX}
              cy={pivotY}
              r={pivotInnerRadius}
              fill="#1F2937"
            />

            {/* Horizontal center line */}
            {/* <line
              x1={x + width / 2 - pivotLineLength}
              y1={y + height / 2}
              x2={x + width / 2 + pivotLineLength}
              y2={y + height / 2}
              stroke="#1F2937"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            /> */}

            {/* Vertical center line */}
            {/* <line
              x1={x + width / 2}
              y1={y + height / 2 - pivotLineLength}
              x2={x + width / 2}
              y2={y + height / 2 + pivotLineLength}
              stroke="#1F2937"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            /> */}
          </g>
        </>
      )}
    </g>
  );
}
