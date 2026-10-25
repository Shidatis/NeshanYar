
"use client";

import type { PointerEvent } from "react";

import { useSketchStore } from "../store/Sketch.store";
import type {
  SketchItem,
  SketchTool,
} from "../store/Sketch.types";

import {
  createSketchShape,
  type SketchShapeType,
} from "../utils/CreateSketchShape";
import { createSketchText } from "../utils/CreateSketchText";

const shapeTypes: SketchShapeType[] = [
  "rectangle",
  "circle",
  "ellipse",
  "triangle",
  "polygon",
  "star",
];

const isShapeTool = (
  tool: SketchTool
): tool is SketchShapeType =>
  shapeTypes.some((type) => type === tool);

// محاسبه نقاط چندضلعی و ستاره
const getPoints = (
  x: number,
  y: number,
  width: number,
  height: number,
  sides: number,
  innerRatio = 1
) => {
  const isStar = innerRatio < 1;
  const count = isStar ? sides * 2 : sides;

  return Array.from({ length: count }, (_, i) => {
    const angle =
      -Math.PI / 2 + (i * 2 * Math.PI) / count;

    const ratio =
      isStar && i % 2 === 1 ? innerRatio : 1;

    return [
      x + width / 2 +
        Math.cos(angle) * (width / 2) * ratio,
      y + height / 2 +
        Math.sin(angle) * (height / 2) * ratio,
    ].join(",");
  }).join(" ");
};

const TestShape = ({ item, previewFontSize, previewFontFamily }: { item: SketchItem, previewFontSize: number, previewFontFamily: string | undefined }) => {
  if(item.type === "text") {
    return (
      <text x={item.x ?? 0} y={item.y ?? 0} fontSize={previewFontSize ?? item.fontSize ?? 16} fontFamily={previewFontFamily ?? item.fontFamily ?? "IRANSansXV"} fill={item.fill ?? "#0C9E9E"}>
        {item.text}
      </text>
    );
  }
  const x = item.x ?? 0;
  const y = item.y ?? 0;
  const width = item.width ?? 0;
  const height = item.height ?? 0;

  const appearance = {
    fill: item.fill ?? "#0C9E9E",
    stroke: item.stroke?.color ?? "none",
    strokeWidth: item.stroke?.width ?? 0,
    strokeLinejoin: item.stroke?.type ?? "miter",
  };

  switch (item.type) {
    case "rectangle":
      return (
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          {...appearance}
        />
      );

    case "circle":
      return (
        <circle
          cx={x + width / 2}
          cy={y + height / 2}
          r={Math.min(width, height) / 2}
          {...appearance}
        />
      );

    case "ellipse":
      return (
        <ellipse
          cx={x + width / 2}
          cy={y + height / 2}
          rx={width / 2}
          ry={height / 2}
          {...appearance}
        />
      );

    case "triangle":
    case "polygon":
    case "star":
      return (
        <polygon
          points={getPoints(
            x,
            y,
            width,
            height,
            item.type === "triangle" ? 3 : 5,
            item.type === "star" ? 0.45 : 1
          )}
          {...appearance}
        />
      );

    default:
      return null;
  }
};

const SketchCanvasTest = () => {
  const items = useSketchStore((s) => s.items);
  const selectedIds = useSketchStore((s) => s.selectedIds);
  const activeTool = useSketchStore((s) => s.activeTool);
  const textPreview = useSketchStore(
    (state) => state.textPreview
  );
  const addItem = useSketchStore((s) => s.addItem);
  const setSelectedIds = useSketchStore(
    (s) => s.setSelectedIds
  );
  const setActiveTool = useSketchStore(
    (s) => s.setActiveTool
  );
  const clearSelection = useSketchStore(
    (s) => s.clearSelection
  );

  const selectedItem = items.find(
    (item) => item.id === selectedIds[0]
  );

  const handlePointerDown = (
    event: PointerEvent<SVGSVGElement>
  ) => {
    if (event.button !== 0) return;

    if (activeTool === "text") {
      const rect = event.currentTarget.getBoundingClientRect();
    
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
    
      const item = createSketchText(x, y);
    
      addItem(item);
      setSelectedIds([item.id]);
      setActiveTool("select");
    
      return;
    }

    if (!isShapeTool(activeTool)) {
      if (activeTool === "select") clearSelection();
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const item = createSketchShape(activeTool, x, y);

    addItem(item);
    setSelectedIds([item.id]);
    setActiveTool("select");
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="border-b bg-white p-3 text-sm">
        ابزار فعال: {activeTool}
      </div>

      <svg
        width="100%"
        height="100%"
        className="min-h-0 flex-1 bg-gray-100"
        style={{
          cursor: isShapeTool(activeTool) || activeTool === "text"
            ? "crosshair"
            : "default",
        }}
        onPointerDown={handlePointerDown}
      >
        {items.map((item) => {
          const selected = selectedIds.includes(item.id);

          return (
            <g
              key={item.id}
              onPointerDown={(e) => {
                if (activeTool !== "select") return;

                e.stopPropagation();
                setSelectedIds([item.id]);
              }}
            >
              <TestShape
                item={item}
                previewFontSize={
                  textPreview?.itemId === item.id
                    ? textPreview.fontSize
                    : undefined
                }
                previewFontFamily={
                  textPreview?.itemId === item.id
                    ? textPreview.fontFamily
                    : undefined
                }
              />

              {selected && item.type !== "text" && (
                <rect
                  x={(item.x ?? 0) - 4}
                  y={(item.y ?? 0) - 4}
                  width={(item.width ?? 0) + 8}
                  height={(item.height ?? 0) + 8}
                  fill="none"
                  stroke="#0C9E9E"
                  strokeWidth={1}
                  strokeDasharray="5 3"
                  pointerEvents="none"
                />
              )}
            </g>
          );
        })}
      </svg>

      <div className="h-40 shrink-0 overflow-auto border-t bg-white p-3">
        <p className="mb-2 text-sm font-semibold">
          اطلاعات المان انتخاب‌شده در Store
        </p>

        <pre className="text-xs" dir="ltr">
          {JSON.stringify(selectedItem ?? null, null, 2)}
        </pre>
      </div>
    </div>
  );
};

export default SketchCanvasTest;
