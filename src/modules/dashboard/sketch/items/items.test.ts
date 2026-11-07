import { describe, expect, it } from "vitest";

import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse/definition";
import {
  polygonDefinition,
  createPolygonItem,
} from "@/modules/dashboard/sketch/items/polygon/definition";
import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";

import { createItemRegistry } from "@/modules/dashboard/sketch/registry/";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";
import { rectangleTool } from "@/modules/dashboard/sketch/tools/rectangle";
const context = {
  id: "test-item",
  center: { x: 200, y: 150 },
};

describe("Sketch Shape Modules", () => {
  it("creates an ellipse", () => {
    const item = ellipseDefinition.create(context);

    expect(item.type).toBe("ellipse");
    expect(item.size.width).toBe(100);
    expect(item.transform.e).toBe(150);
    expect(item.transform.f).toBe(100);
  });

  it("creates a polygon", () => {
    const item = polygonDefinition.create(context);

    expect(item.type).toBe("polygon");
    expect(item.sides).toBe(5);
  });

  it("creates a triangle", () => {
    const item = createPolygonItem(context, 3);

    expect(item.type).toBe("polygon");
    expect(item.sides).toBe(3);
  });

  it("creates a pentagon", () => {
    const item = createPolygonItem(context, 5);

    expect(item.sides).toBe(5);
  });

  it("rejects invalid polygon sides", () => {
    expect(() => createPolygonItem(context, 2)).toThrow();
  });

  it("rejects fractional polygon sides", () => {
    expect(() => createPolygonItem(context, 4.5)).toThrow();
  });

  it("creates a star", () => {
    const item = starDefinition.create(context);

    expect(item.type).toBe("star");
    expect(item.points).toBe(5);
    expect(item.innerRatio).toBe(0.382);
  });

  it("registers all three shapes", () => {
    const registry = createItemRegistry([
      ellipseDefinition,
      polygonDefinition,
      starDefinition,
    ]);

    expect(registry.getAll()).toHaveLength(3);

    expect(registry.get("ellipse")).toBeDefined();
    expect(registry.get("polygon")).toBeDefined();
    expect(registry.get("star")).toBeDefined();
  });

  it("creates shapes through the registry", () => {
    const registry = createItemRegistry([
      ellipseDefinition,
      polygonDefinition,
      starDefinition,
    ]);

    const item = registry.create("star", context);

    expect(item.type).toBe("star");
    expect(item.id).toBe("test-item");
  });

  describe("Default Shape Appearance Integration", () => {
    const context = {
      id: "appearance-test",
      center: { x: 200, y: 150 },
    };

    const createShapes = () => [
      rectangleDefinition.create(context),
      ellipseDefinition.create(context),
      createPolygonItem(context, 3),
      createPolygonItem(context, 5),
      starDefinition.create(context),
    ];

    it("creates every shape without fill", () => {
      for (const item of createShapes()) {
        expect(item.fill).toBeNull();
      }
    });

    it("applies a real black outline to every shape", () => {
      for (const item of createShapes()) {
        expect(item.stroke).toEqual(createDefaultShapeAppearance().stroke);
      }
    });

    it("uses a centered, non-scaling outline", () => {
      for (const item of createShapes()) {
        expect(item.stroke?.position).toBe("center");
        expect(item.stroke?.scaleWithObject).toBe(false);
        expect(item.stroke?.width).toBe(0.288);
      }
    });

    it("creates independent stroke objects", () => {
      const first = rectangleDefinition.create(context);
      const second = rectangleDefinition.create({
        ...context,
        id: "second",
      });

      expect(first.stroke).not.toBe(second.stroke);
    });

    it("preserves the star geometry parameters", () => {
      const star = starDefinition.create(context);

      expect(star.points).toBe(5);
      expect(star.innerRatio).toBe(0.382);
    });
  });

  describe("Rectangle size-aware creation", () => {
    it("creates rectangle with provided dimensions", () => {
      const item = rectangleDefinition.create({
        id: "rect-sized",
        center: { x: 180, y: 190 },
        size: {
          width: 160,
          height: 80,
        },
      });

      expect(item.size).toEqual({
        width: 160,
        height: 80,
      });

      expect(item.transform).toEqual({
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        e: 100,
        f: 150,
      });
    });

    it("preserves default dimensions", () => {
      const item = rectangleDefinition.create({
        id: "rect-default",
        center: { x: 200, y: 150 },
      });

      expect(item.size).toEqual({
        width: 100,
        height: 50,
      });

      expect(item.transform.e).toBe(150);
      expect(item.transform.f).toBe(125);
    });

    it("passes dimensions through rectangle tool", () => {
      const item = rectangleTool.createItem({
        id: "rect-tool",
        center: { x: 180, y: 190 },
        size: {
          width: 160,
          height: 80,
        },
      });

      expect(item.type).toBe("rectangle");

      if (item.type !== "rectangle") {
        throw new Error("Expected rectangle");
      }

      expect(item.size.width).toBe(160);
      expect(item.size.height).toBe(80);
      expect(item.transform.e).toBe(100);
      expect(item.transform.f).toBe(150);
    });

    it("rejects invalid dimensions", () => {
      for (const width of [0, -10, NaN, Infinity]) {
        expect(() =>
          rectangleDefinition.create({
            id: "invalid-width",
            center: { x: 0, y: 0 },
            size: {
              width,
              height: 50,
            },
          }),
        ).toThrow();
      }

      for (const height of [0, -10, NaN, Infinity]) {
        expect(() =>
          rectangleDefinition.create({
            id: "invalid-height",
            center: { x: 0, y: 0 },
            size: {
              width: 100,
              height,
            },
          }),
        ).toThrow();
      }
    });

    it("preserves default appearance", () => {
      const item = rectangleDefinition.create({
        id: "rect-appearance",
        center: { x: 180, y: 190 },
        size: {
          width: 160,
          height: 80,
        },
      });

      const appearance = createDefaultShapeAppearance();

      expect(item.fill).toEqual(appearance.fill);
      expect(item.stroke).toEqual(appearance.stroke);
    });
  });
});
