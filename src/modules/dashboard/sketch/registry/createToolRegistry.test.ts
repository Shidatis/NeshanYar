
import {
    describe,
    expect,
    it,
  } from "vitest";
  
  import {
    createToolRegistry,
  } from "@/modules/dashboard/sketch/registry/createToolRegistry";
  
  import { selectTool } from "@/modules/dashboard/sketch/tools/select";
import { pentagonTool } from "@/modules/dashboard/sketch/tools/pentagon";
  
  describe("Sketch Tool Registry", () => {
    it("registers tools", () => {
      const registry = createToolRegistry([
        selectTool,
        pentagonTool,
      ]);
  
      expect(registry.has("select")).toBe(true);
      expect(registry.has("pentagon")).toBe(true);
    });
  
    it("returns tool definitions", () => {
      const registry = createToolRegistry([
        selectTool,
      ]);
  
      expect(registry.get("select")).toBe(selectTool);
    });
  
    it("rejects duplicate tool IDs", () => {
      expect(() =>
        createToolRegistry([
          selectTool,
          selectTool,
        ])
      ).toThrow("Duplicate tool definition");
    });
  
    it("rejects empty tool IDs", () => {
      expect(() =>
        createToolRegistry([
          { ...selectTool, id: "" },
        ])
      ).toThrow("Invalid tool ID");
    });
  
    it("creates a hexagon using polygon", () => {
      const item = pentagonTool.createItem({
        id: "hex-1",
        center: { x: 200, y: 150 },
      });
  
      expect(item.type).toBe("polygon");
  
      if (item.type !== "polygon") {
        throw new Error("Expected polygon");
      }
  
      expect(item.sides).toBe(5);
      expect(item.id).toBe("hex-1");
    });
  
    it("keeps tool instances independent", () => {
      const first = createToolRegistry([
        selectTool,
        pentagonTool,
      ]);
  
      const second = createToolRegistry([
        selectTool,
      ]);
  
      expect(first.has("pentagon")).toBe(true);
      expect(second.has("pentagon")).toBe(false);
    });
  
    it("returns all tools in registration order", () => {
      const registry = createToolRegistry([
        selectTool,
        pentagonTool,
      ]);
  
      expect(
        registry.getAll().map((tool) => tool.id)
      ).toEqual(["select", "pentagon"]);
    });
  });
  