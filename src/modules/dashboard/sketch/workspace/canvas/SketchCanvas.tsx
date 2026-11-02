import type { PointerEvent as ReactPointerEvent } from "react";
import type { Point } from "@/modules/dashboard/sketch/domain/documents";
import { clientPointToDocument } from "@/modules/dashboard/sketch/workspace/canvas/pointerCoordinates";
import {
  getPolygonVertices,
  getStarVertices,
  verticesToClosedPath,
} from "@/modules/dashboard/sketch/domain/shapes";
import type {
  SketchDocument,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type { Rect } from "@/modules/dashboard/sketch/domain/documents";
import SelectionBoundsOverlay from "./SelectionBoundsOverlay";
import type { ResizeCornerHandle } from "@/modules/dashboard/sketch/operations/resize-selection";
import type { ResizePointerModifiers } from "@/modules/dashboard/sketch/application/interactions/cornerResizePointer";
interface SketchCanvasProps {
  document: SketchDocument;
  selectionBounds?: Rect | null;
  onDocumentPointerDown?: (point: Point, shiftKey: boolean) => void;
  onResizeStart?: (handle: ResizeCornerHandle, pointerId: number) => boolean;
  onResizeMove?: (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => void;
  onResizeEnd?: (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => void;
  onResizeCancel?: (pointerId: number) => void;
}

type ShapeItem = Extract<
  SketchItem,
  {
    type: "rectangle" | "ellipse" | "polygon" | "star";
  }
>;
function getShapeStrokeProps(item: ShapeItem) {
  const stroke = item.stroke;
  if (!stroke) {
    return {
      stroke: "none" as const,
    };
  }
  return {
    stroke: stroke.color,
    strokeWidth: stroke.width,
    strokeLinejoin: stroke.join,
    strokeMiterlimit: stroke.miterLimit,
    vectorEffect:
      stroke.scaleWithObject === false
        ? ("non-scaling-stroke" as const)
        : undefined,
  };
}

function renderItem(item: SketchItem) {
  if (!item.visible) {
    return null;
  }

  const { a, b, c, d, e, f } = item.transform;

  const transform = `matrix(${a} ${b} ${c} ${d} ${e} ${f})`;

  switch (item.type) {
    case "rectangle":
      return (
        <rect
          key={item.id}
          x={0}
          y={0}
          width={item.size.width}
          height={item.size.height}
          transform={transform}
          fill={item.fill ?? "none"}
          {...getShapeStrokeProps(item)}
        />
      );

    case "ellipse":
      return (
        <ellipse
          key={item.id}
          cx={item.size.width / 2}
          cy={item.size.height / 2}
          rx={item.size.width / 2}
          ry={item.size.height / 2}
          transform={transform}
          fill={item.fill ?? "none"}
          {...getShapeStrokeProps(item)}
        />
      );

    case "polygon":
      return (
        <path
          key={item.id}
          d={verticesToClosedPath(getPolygonVertices(item))}
          transform={transform}
          fill={item.fill ?? "none"}
          {...getShapeStrokeProps(item)}
        />
      );

    case "star":
      return (
        <path
          key={item.id}
          d={verticesToClosedPath(getStarVertices(item))}
          transform={transform}
          fill={item.fill ?? "none"}
          {...getShapeStrokeProps(item)}
        />
      );

    default:
      return null;
  }
}

const SketchCanvas = ({
  document,
  selectionBounds = null,
  onResizeStart,
  onResizeMove,
  onResizeEnd,
  onResizeCancel,
  onDocumentPointerDown,
}: SketchCanvasProps) => {
  const { width, height } = document.page;

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.button !== 0 || !onDocumentPointerDown) {
      return;
    }

    const point = clientPointToDocument(event.currentTarget, {
      x: event.clientX,
      y: event.clientY,
    });

    if (!point) {
      return;
    }

    // Ignore pointers outside the document page.
    if (point.x < 0 || point.y < 0 || point.x > width || point.y > height) {
      return;
    }

    onDocumentPointerDown(point, event.shiftKey ?? false);
  };

  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        className="max-h-full max-w-full bg-white"
        onPointerDown={handlePointerDown}

        onPointerMove={(event) => {
          const point = clientPointToDocument(event.currentTarget, {
            x: event.clientX,
            y: event.clientY,
          });

          if (!point) return;

          onResizeMove?.(event.pointerId, point, {
            shiftKey: event.shiftKey,
            altKey: event.altKey,
          });
        }}
        onPointerUp={(event) => {
          const svg = event.currentTarget;

          const point = clientPointToDocument(svg, {
            x: event.clientX,
            y: event.clientY,
          });

          if (point) {
            onResizeEnd?.(event.pointerId, point, {
              shiftKey: event.shiftKey,
              altKey: event.altKey,
            });
          } else {
            onResizeCancel?.(event.pointerId);
          }

          if (svg.hasPointerCapture(event.pointerId)) {
            svg.releasePointerCapture(event.pointerId);
          }
        }}

        onPointerCancel={(event) => {
          onResizeCancel?.(event.pointerId);
        }}

        onLostPointerCapture={(event) => {
          onResizeCancel?.(event.pointerId);
        }}
      >
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill="transparent"
          pointerEvents="all"
        />
        {document.items.map(renderItem)}
        <SelectionBoundsOverlay
          bounds={selectionBounds}
          onHandlePointerDown={(handle, event) => {
            const svg = event.currentTarget.ownerSVGElement;
            if (!svg) return;
            const started = onResizeStart?.(handle, event.pointerId);
            if (started) {
              event.preventDefault();
              svg.setPointerCapture(event.pointerId);
            }
          }}
        />
      </svg>
    </div>
  );
};

export default SketchCanvas;
