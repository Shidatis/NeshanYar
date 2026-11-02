
import {
    describe,
    expect,
    it,
  } from "vitest";
  
  import {
    createItemRegistry,
  } from "./createItemRegistry";
  
  import {
    rectangleDefinition,
  } from "../items/rectangle";
  
  describe("Sketch Item Registry", () => {
    it("registers item definitions", () => {
      const registry = createItemRegistry([
        rectangleDefinition,
      ]);
  
      expect(registry.get("rectangle"))
        .toBe(rectangleDefinition);
    });
  
    it("creates an item", () => {
      const registry = createItemRegistry([
        rectangleDefinition,
      ]);
  
      const item = registry.create(
        "rectangle",
        {
          id: "rect-1",
          center: { x: 200, y: 150 },
        }
      );
  
      expect(item.id).toBe("rect-1");
      expect(item.type).toBe("rectangle");
  
      if (item.type !== "rectangle") {
        throw new Error("Expected rectangle");
      }
  
      expect(item.size.width).toBe(100);
      expect(item.size.height).toBe(50);
      expect(item.transform.e).toBe(150);
      expect(item.transform.f).toBe(125);
    });
  
    it("rejects duplicate definitions", () => {
      expect(() =>
        createItemRegistry([
          rectangleDefinition,
          rectangleDefinition,
        ])
      ).toThrow("Duplicate item definition");
    });
  
    it("rejects unregistered item types", () => {
      const registry = createItemRegistry([
        rectangleDefinition,
      ]);
  
      expect(() =>
        registry.create("ellipse", {
          id: "ellipse-1",
          center: { x: 0, y: 0 },
        })
      ).toThrow("Unknown item type");
    });
  
    it("returns registered definitions", () => {
      const registry = createItemRegistry([
        rectangleDefinition,
      ]);
  
      expect(
        registry.getAll().map((item) => item.type)
      ).toEqual(["rectangle"]);
    });
  
    it("keeps registry instances independent", () => {
      const first = createItemRegistry([
        rectangleDefinition,
      ]);
  
      const second = createItemRegistry([]);
  
      expect(first.get("rectangle")).toBeDefined();
      expect(second.get("rectangle")).toBeUndefined();
    });
  });
  