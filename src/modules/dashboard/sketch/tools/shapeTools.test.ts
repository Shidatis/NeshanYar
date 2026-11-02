
import { describe, expect, it } from "vitest";

import { createToolRegistry } from "../registry";

import { selectTool } from "@/modules/dashboard/sketch/tools/select";
import { rectangleTool } from "@/modules/dashboard/sketch/tools/rectangle";
import { circleTool } from "@/modules/dashboard/sketch/tools/circle";
import { ellipseTool } from "@/modules/dashboard/sketch/tools/ellipse";
import { triangleTool } from "@/modules/dashboard/sketch/tools/triangle";
import { starTool } from "@/modules/dashboard/sketch/tools/star";
import { pentagonTool } from "@/modules/dashboard/sketch/tools/pentagon";

const context = {
  id: "test-item",
  center: { x: 200, y: 150 },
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
    const registry = createToolRegistry([
      selectTool,
      ...shapeTools,
    ]);

    expect(registry.getAll()).toHaveLength(7);

    expect(
      registry.getAll().map((tool) => tool.id)
    ).toEqual([
      "select",
      "rectangle",
      "circle",
      "ellipse",
      "triangle",
      "star",
      "pentagon",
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

  it("creates a circle with equal dimensions", () => {
    const item = circleTool.createItem(context);

    expect(item.type).toBe("ellipse");

    if (item.type !== "ellipse") {
      throw new Error("Expected ellipse");
    }

    expect(item.size.width).toBe(item.size.height);
  });

  it("creates an ellipse with different dimensions", () => {
    const item = ellipseTool.createItem(context);

    expect(item.type).toBe("ellipse");

    if (item.type !== "ellipse") {
      throw new Error("Expected ellipse");
    }

    expect(item.size.width).not.toBe(
      item.size.height
    );
  });

  it("creates triangle and pentagon correctly", () => {
    const triangle = triangleTool.createItem(context);
    const pentagon = pentagonTool.createItem(context);

    expect(triangle.type).toBe("polygon");
    expect(pentagon.type).toBe("polygon");

    if (
      triangle.type !== "polygon" ||
      pentagon.type !== "polygon"
    ) {
      throw new Error("Expected polygons");
    }

    expect(triangle.sides).toBe(3);
    expect(pentagon.sides).toBe(5);
  });

  it("creates all shapes centered correctly", () => {
    for (const tool of shapeTools) {
      const item = tool.createItem(context);

      if (!("size" in item)) {
        throw new Error("Expected sized item");
      }

      const centerX =
        item.transform.e + item.size.width / 2;

      const centerY =
        item.transform.f + item.size.height / 2;

      expect(centerX).toBe(context.center.x);
      expect(centerY).toBe(context.center.y);
    }
  });

  it("does not register a hexagon tool", () => {
    const registry = createToolRegistry([
      selectTool,
      ...shapeTools,
    ]);

    expect(registry.has("hexagon")).toBe(false);
  });
});
