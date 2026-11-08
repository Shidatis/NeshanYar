import {
  useRef,
  type PointerEvent as ReactPointerEvent,
  useState,
  useEffect,
} from "react";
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
  Rect,
} from "@/modules/dashboard/sketch/domain/documents";

import SelectionBoundsOverlay, {
  getResizeCursor,
} from "../overlays/SelectionBoundsOverlay";
import type { ResizePointerModifiers } from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import type { ResizeHandle } from "@/modules/dashboard/sketch/application/interactions/resize/resizeHandle";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import CanvasFooter from "../../canvasBottom/CanvasFooter";

interface SketchCanvasProps {
  document: SketchDocument;
  selectionBounds?: Rect | null;
  onDocumentPointerDown?: (point: Point, shiftKey: boolean) => void;
  onResizeStart?: (handle: ResizeHandle, pointerId: number) => boolean;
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

  marqueeBounds?: Rect | null;

  onMarqueeStart?: (
    point: Point,
    pointerId: number,
    shiftKey: boolean,
    altKey: boolean,
  ) => boolean;

  onMarqueeMove?: (pointerId: number, point: Point) => void;

  onMarqueeEnd?: (pointerId: number, point: Point) => void;

  onMarqueeCancel?: (pointerId: number) => void;

  onMoveStart?: (point: Point, pointerId: number) => boolean;

  onMoveMove?: (pointerId: number, point: Point) => void;

  onMoveEnd?: (pointerId: number, point: Point) => void;

  onMoveCancel?: (pointerId: number) => void;

  transformMode?: SelectionTransformMode;
  onRotateStart?: (point: Point, pointerId: number) => boolean;

  onRotateMove?: (pointerId: number, point: Point) => void;

  onRotateEnd?: (pointerId: number, point: Point) => void;

  onRotateCancel?: (pointerId: number) => void;

  activeToolId?: string;

  onDrawStart?: (point: Point, pointerId: number) => boolean;

  onDrawMove?: (pointerId: number, point: Point) => void;

  onDrawEnd?: (pointerId: number, point: Point) => void;

  onDrawCancel?: (pointerId: number) => void;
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

  const isHairline = stroke.mode === "hairline";

  return {
    stroke: stroke.color,

    // Hairline: always 1 CSS pixel on screen.
    // Normal: use the real document stroke width.
    strokeWidth: isHairline ? 1 : stroke.width,

    strokeLinejoin: stroke.join,
    strokeMiterlimit: stroke.miterLimit,

    // Keep Hairline thickness independent of zoom.
    vectorEffect: isHairline ? ("non-scaling-stroke" as const) : undefined,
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
  marqueeBounds = null,
  onMarqueeStart,
  onMarqueeMove,
  onMarqueeEnd,
  onMarqueeCancel,
  onMoveStart,
  onMoveMove,
  onMoveEnd,
  onMoveCancel,
  transformMode = "resize",
  onRotateStart,
  onRotateMove,
  onRotateEnd,
  onRotateCancel,
  activeToolId,
  onDrawStart,
  onDrawMove,
  onDrawEnd,
  onDrawCancel,
}: SketchCanvasProps) => {
  const { width, height } = document.page;
  //refs
  const svgRef = useRef<SVGSVGElement>(null);
  const activeResizePointerRef = useRef<number | null>(null);
  const activeMovePointerRef = useRef<number | null>(null);
  const activeRotatePointerRef = useRef<number | null>(null);
  const activeDrawPointerRef = useRef<number | null>(null);

  const [activeResizeHandle, setActiveResizeHandle] =
    useState<ResizeHandle | null>(null);

  const clearResizeCursor = (pointerId: number) => {
    if (activeResizePointerRef.current !== pointerId) {
      return;
    }

    activeResizePointerRef.current = null;
    setActiveResizeHandle(null);
  };

  const [isMoving, setIsMoving] = useState(false);
  const [isHoveringShape, setIsHoveringShape] = useState(false);

  const [isRotating, setIsRotating] = useState(false);
  const [screenScale, setScreenScale] = useState(1);
  const clearRotateCursor = (pointerId: number) => {
    if (activeRotatePointerRef.current !== pointerId) {
      return;
    }

    activeRotatePointerRef.current = null;
    setIsRotating(false);
  };
  const clearMoveCursor = (pointerId: number) => {
    if (activeMovePointerRef.current !== pointerId) return;

    activeMovePointerRef.current = null;
    setIsMoving(false);
  };

  const handlePointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) {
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

    if (activeToolId === "rectangle") {
      if (activeDrawPointerRef.current !== null) {
        return;
      }

      const started = onDrawStart?.(point, event.pointerId);

      if (started) {
        activeDrawPointerRef.current = event.pointerId;

        event.currentTarget.setPointerCapture(event.pointerId);

        event.preventDefault();
      }

      return;
    }

    if (activeToolId !== "select") {
      return;
    }
    const marqueeStarted = onMarqueeStart?.(
      point,
      event.pointerId,
      event.shiftKey,
      event.altKey,
    );

    if (marqueeStarted) {
      event.currentTarget.setPointerCapture(event.pointerId);
      return;
    }

    if (!event.shiftKey) {
      const moveStarted = onMoveStart?.(point, event.pointerId);

      if (moveStarted) {
        activeMovePointerRef.current = event.pointerId;
        setIsMoving(true);

        event.currentTarget.setPointerCapture(event.pointerId);
        return;
      }
    }

    onDocumentPointerDown?.(point, event.shiftKey);
  };

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      const drawPointerId = activeDrawPointerRef.current;

      if (drawPointerId !== null) {
        activeDrawPointerRef.current = null;

        onDrawCancel?.(drawPointerId);

        const svg = svgRef.current;

        if (svg?.hasPointerCapture(drawPointerId)) {
          svg.releasePointerCapture(drawPointerId);
        }

        event.preventDefault();
        return;
      }

      const rotatePointerId = activeRotatePointerRef.current;

      if (rotatePointerId !== null) {
        onRotateCancel?.(rotatePointerId);
        clearRotateCursor(rotatePointerId);

        const svg = svgRef.current;

        if (svg?.hasPointerCapture(rotatePointerId)) {
          svg.releasePointerCapture(rotatePointerId);
        }
      }
      const movePointerId = activeMovePointerRef.current;

      if (movePointerId !== null) {
        onMoveCancel?.(movePointerId);
        clearMoveCursor(movePointerId);

        const svg = svgRef.current;

        if (svg?.hasPointerCapture(movePointerId)) {
          svg.releasePointerCapture(movePointerId);
        }
      }
      const pointerId = activeResizePointerRef.current;

      if (pointerId === null) return;

      onResizeCancel?.(pointerId);

      activeResizePointerRef.current = null;
      setActiveResizeHandle(null);

      const svg = svgRef.current;

      if (svg?.hasPointerCapture(pointerId)) {
        svg.releasePointerCapture(pointerId);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onResizeCancel, onMoveCancel, onRotateCancel, onDrawCancel]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const updateScreenScale = () => {
      const rect = svg.getBoundingClientRect();

      if (width <= 0 || rect.width <= 0) {
        return;
      }

      const nextScale = rect.width / width;

      setScreenScale((previous) =>
        Math.abs(previous - nextScale) < 0.000001 ? previous : nextScale,
      );
    };

    updateScreenScale();

    const observer = new ResizeObserver(updateScreenScale);
    observer.observe(svg);

    return () => observer.disconnect();
  }, [width, height]);

  useEffect(() => {
    if (activeToolId === "rectangle") {
      return;
    }

    const pointerId = activeDrawPointerRef.current;

    if (pointerId === null) return;

    activeDrawPointerRef.current = null;

    onDrawCancel?.(pointerId);

    const svg = svgRef.current;

    if (svg?.hasPointerCapture(pointerId)) {
      svg.releasePointerCapture(pointerId);
    }
  }, [activeToolId, onDrawCancel]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center overflow-hidden">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        data-active-tool={activeToolId}
        className="bg-surface-default h-full w-full"
        onPointerDown={handlePointerDown}
        shapeRendering="geometricPrecision"
        style={{
          cursor:
            activeToolId === "text"
              ? "text"
              : activeToolId !== "select"
                ? "crosshair"
                : isRotating
                  ? "grabbing"
                  : (getResizeCursor(activeResizeHandle) ??
                    (isMoving
                      ? "grabbing"
                      : isHoveringShape
                        ? "grab"
                        : "default")),
        }}
        onPointerMove={(event) => {
          const point = clientPointToDocument(event.currentTarget, {
            x: event.clientX,
            y: event.clientY,
          });

          if (!point) return;

          const drawPointerId = activeDrawPointerRef.current;

          if (drawPointerId !== null) {
            if (drawPointerId === event.pointerId) {
              onDrawMove?.(event.pointerId, point);
            }

            // While drawing, do not dispatch this event
            // to Move, Resize, Rotate or Marquee.
            return;
          }

          onRotateMove?.(event.pointerId, point);
          onResizeMove?.(event.pointerId, point, {
            shiftKey: event.shiftKey,
            altKey: event.altKey,
          });
          onMoveMove?.(event.pointerId, point);
          onMarqueeMove?.(event.pointerId, point);
        }}
        onPointerUp={(event) => {
          const svg = event.currentTarget;

          const point = clientPointToDocument(svg, {
            x: event.clientX,
            y: event.clientY,
          });

          const drawPointerId = activeDrawPointerRef.current;

          if (drawPointerId !== null) {
            if (drawPointerId !== event.pointerId) {
              return;
            }

            // Clear BEFORE releasing capture, otherwise
            // LostPointerCapture could cancel a finished draw.
            activeDrawPointerRef.current = null;

            if (point) {
              onDrawEnd?.(event.pointerId, point);
            } else {
              onDrawCancel?.(event.pointerId);
            }

            if (svg.hasPointerCapture(event.pointerId)) {
              svg.releasePointerCapture(event.pointerId);
            }

            return;
          }

          if (point) {
            if (
              activeRotatePointerRef.current === null &&
              activeMovePointerRef.current === null &&
              activeResizePointerRef.current === null &&
              !marqueeBounds
            ) {
              const hit = hitTestDocument(document, point);

              setIsHoveringShape(hit !== null);
            }
            onRotateEnd?.(event.pointerId, point);
            onResizeEnd?.(event.pointerId, point, {
              shiftKey: event.shiftKey,
              altKey: event.altKey,
            });
            onMoveEnd?.(event.pointerId, point);
            onMarqueeEnd?.(event.pointerId, point);
          } else {
            onRotateCancel?.(event.pointerId);
            onResizeCancel?.(event.pointerId);
            onMarqueeCancel?.(event.pointerId);
            onMoveCancel?.(event.pointerId);
          }

          if (svg.hasPointerCapture(event.pointerId)) {
            clearRotateCursor(event.pointerId);
            clearResizeCursor(event.pointerId);
            clearMoveCursor(event.pointerId);
            svg.releasePointerCapture(event.pointerId);
          }
        }}

        onPointerCancel={(event) => {
          clearMoveCursor(event.pointerId);
          onResizeCancel?.(event.pointerId);
          onMarqueeCancel?.(event.pointerId);
          onMoveCancel?.(event.pointerId);
          clearRotateCursor(event.pointerId);
          onRotateCancel?.(event.pointerId);
          if (activeDrawPointerRef.current === event.pointerId) {
            activeDrawPointerRef.current = null;
            onDrawCancel?.(event.pointerId);
            return;
          }
        }}

        onLostPointerCapture={(event) => {
          clearMoveCursor(event.pointerId);
          onResizeCancel?.(event.pointerId);
          onMarqueeCancel?.(event.pointerId);
          onMoveCancel?.(event.pointerId);
          clearRotateCursor(event.pointerId);
          onRotateCancel?.(event.pointerId);
          if (activeDrawPointerRef.current === event.pointerId) {
            activeDrawPointerRef.current = null;
            onDrawCancel?.(event.pointerId);
            return;
          }
        }}
        onPointerLeave={() => {
          if (
            activeRotatePointerRef.current === null &&
            activeMovePointerRef.current === null &&
            activeResizePointerRef.current === null
          ) {
            setIsHoveringShape(false);
          }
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
          bounds={activeToolId === "select" ? selectionBounds : null}
          onHandlePointerDown={(handle, event) => {
            const svg = event.currentTarget.ownerSVGElement;
            if (!svg) return;
            const started = onResizeStart?.(handle, event.pointerId);
            if (started) {
              event.preventDefault();

              svg.setPointerCapture(event.pointerId);

              activeResizePointerRef.current = event.pointerId;

              setActiveResizeHandle(handle);
            }
          }}
          mode={transformMode}

          onRotationHandlePointerDown={(event) => {
            const svg = event.currentTarget.ownerSVGElement;

            if (!svg) return;

            const point = clientPointToDocument(svg, {
              x: event.clientX,
              y: event.clientY,
            });

            if (!point) return;

            const started = onRotateStart?.(point, event.pointerId);

            if (!started) return;

            event.preventDefault();

            activeRotatePointerRef.current = event.pointerId;
            setIsRotating(true);

            svg.setPointerCapture(event.pointerId);
          }}
          screenScale={screenScale}
        />
        {marqueeBounds && (
          <rect
            data-marquee-selection
            x={marqueeBounds.x}
            y={marqueeBounds.y}
            width={marqueeBounds.width}
            height={marqueeBounds.height}
            fill="#0C9E9E"
            fillOpacity={0.08}
            stroke="#0C9E9E"
            strokeWidth={1}
            strokeDasharray="5 4"
            vectorEffect="non-scaling-stroke"
            pointerEvents="none"
          />
        )}
      </svg>
      <CanvasFooter />
    </div>
  );
};

export default SketchCanvas;
