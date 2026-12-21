import { describe, expect, it } from "vitest";

import { createToolRegistry } from "../registry";

import { selectTool } from "@/modules/dashboard/sketch/tools/select";
import { rectangleTool } from "@/modules/dashboard/sketch/tools/rectangle";
import { circleTool, circleDiameterFromDragSize } from "@/modules/dashboard/sketch/tools/circle";
import { ellipseTool } from "@/modules/dashboard/sketch/tools/ellipse";
import { triangleTool } from "@/modules/dashboard/sketch/tools/triangle";
import { starTool } from "@/modules/dashboard/sketch/tools/star";
import { pentagonTool } from "@/modules/dashboard/sketch/tools/pentagon";
import {
  SHAPE_DRAW_TOOLS,
  createShapeDrawToolRegistry,
  isShapeDrawToolId,
} from "@/modules/dashboard/sketch/tools/shapeDrawTools";

const context = {
  id: "test-item",
  center: { x: 200, y: 150 },
};

const dragContext = {
  id: "drag-item",
  center: { x: 180, y: 190 },
  size: { width: 160, height: 80 },
};

const shapeTools = [
  rectangleTool,
  circleTool,
  ellipseTool,
  triangleTool,
  starTool,
  pentagonTool,
] as const;

describe("Sketch Shape Tools", () => {
  it("registers all current shape tools", () => {
    const registry = createToolRegistry([selectTool, ...shapeTools]);

    expect(registry.getAll()).toHaveLength(7);

    expect(registry.getAll().map((tool) => tool.id)).toEqual([
      "select",
      "rectangle",
      "circle",
      "ellipse",
      "triangle",
      "star",
      "pentagon",
    ]);
  });

  it("shape draw registry excludes text/hand/ruler", () => {
    const registry = createShapeDrawToolRegistry();
    expect(registry.getAll()).toHaveLength(13);
    expect(isShapeDrawToolId("rectangle")).toBe(true);
    expect(isShapeDrawToolId("circle")).toBe(true);
    expect(isShapeDrawToolId("text")).toBe(false);
    expect(isShapeDrawToolId("hand")).toBe(false);
    expect(isShapeDrawToolId("ruler")).toBe(false);
    expect(SHAPE_DRAW_TOOLS.map((t) => t.id)).toEqual([
      "rectangle",
      "circle",
      "ellipse",
      "triangle",
      "pentagon",
      "star",
      "roundedRectangle", "diamond", "hexagon", "octagon", "arrow", "doubleArrow", "bentArrow",
    ]);
  });

  it("creates correct item types", () => {
    const expectedTypes = [
      "rectangle",
      "ellipse",
      "ellipse",
      "polygon",
      "star",
      "polygon",
    ];

    shapeTools.forEach((tool, index) => {
      const item = tool.createItem(context);

      expect(item.type).toBe(expectedTypes[index]);
      expect(item.id).toBe("test-item");
      expect(item.type).toBe(tool.itemType);
    });
  });

  it("creates a circle with equal dimensions (default size)", () => {
    const item = circleTool.createItem(context);

    expect(item.type).toBe("ellipse");
    if (item.type !== "ellipse") throw new Error("Expected ellipse");
    expect(item.size.width).toBe(item.size.height);
    expect(item.size.width).toBe(100);
  });

  it("9. circle diameter = max(dragW, dragH) and stays square", () => {
    expect(circleDiameterFromDragSize({ width: 160, height: 80 })).toBe(160);
    expect(circleDiameterFromDragSize({ width: 40, height: 90 })).toBe(90);
    expect(circleDiameterFromDragSize(undefined)).toBe(100);

    const item = circleTool.createItem(dragContext);
    if (item.type !== "ellipse") throw new Error("Expected ellipse");
    expect(item.size.width).toBe(160);
    expect(item.size.height).toBe(160);
    expect(item.transform.e).toBe(dragContext.center.x - 80);
    expect(item.transform.f).toBe(dragContext.center.y - 80);
  });

  it("10. ellipse keeps actual drag width and height", () => {
    const item = ellipseTool.createItem(dragContext);
    if (item.type !== "ellipse") throw new Error("Expected ellipse");
    expect(item.size).toEqual({ width: 160, height: 80 });
    expect(item.transform.e).toBe(100);
    expect(item.transform.f).toBe(150);
  });

  it("8/11/12/13. rectangle/triangle/pentagon/star fit drag bounds", () => {
    const rect = rectangleTool.createItem(dragContext);
    if (rect.type !== "rectangle") throw new Error("rect");
    expect(rect.size).toEqual({ width: 160, height: 80 });

    const tri = triangleTool.createItem(dragContext);
    if (tri.type !== "polygon") throw new Error("tri");
    expect(tri.sides).toBe(3);
    expect(tri.size).toEqual({ width: 160, height: 80 });

    const pent = pentagonTool.createItem(dragContext);
    if (pent.type !== "polygon") throw new Error("pent");
    expect(pent.sides).toBe(5);
    expect(pent.size).toEqual({ width: 160, height: 80 });

    const star = starTool.createItem(dragContext);
    if (star.type !== "star") throw new Error("star");
    expect(star.points).toBe(5);
    expect(star.size).toEqual({ width: 160, height: 80 });
  });

  it("keeps default fill null (no fill) and closed stroke appearance", () => {
    for (const tool of shapeTools) {
      const item = tool.createItem(dragContext);
      expect("fill" in item).toBe(true);
      expect((item as { fill: unknown }).fill).toBeNull();
      expect((item as { stroke?: { color?: string } }).stroke?.color).toBeTruthy();
    }
  });

  it("default-size APIs without size still work", () => {
    const ellipse = ellipseTool.createItem(context);
    if (ellipse.type !== "ellipse") throw new Error("ellipse");
    expect(ellipse.size).toEqual({ width: 100, height: 100 });

    const poly = triangleTool.createItem(context);
    if (poly.type !== "polygon") throw new Error("poly");
    expect(poly.size).toEqual({ width: 100, height: 100 });
  });
});
