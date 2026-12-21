import { describe, expect, it } from "vitest";
import { predefinedShapeTools } from "./predefinedShapes";
import { getShapeClickSize, isShapeDrawToolId } from "./shapeDrawTools";
import { SKETCH_SCHEMA_VERSION, isEditableVectorItem, type SketchDocument } from "../domain/documents";
import { resolveSvgLocalBounds } from "../domain/transform/svgBounds";
import { createShapeDrawPointerController } from "../application/interactions/draw/shapeDrawPointer";
import { createSketchSession } from "../application/editor/SketchSession";
import { toDesignNextBoxes } from "../commands/export/designNextAdapter";
const empty = (): SketchDocument => ({ id: "presets", name: "Presets", schemaVersion: SKETCH_SCHEMA_VERSION,
  page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [], items: [] });

describe("predefined shape tools", () => {
  for (const tool of predefinedShapeTools) {
    it(`${tool.id}: supports click, drag, export preparation and undo/redo`, () => {
      expect(isShapeDrawToolId(tool.id)).toBe(true);
      const clickSize = getShapeClickSize(tool.id, 0.5)!;
      expect(clickSize.width).toBeGreaterThan(0);
      const document = empty();
      const draw = createShapeDrawPointerController();
      draw.start(document, tool, { x: 10, y: 20 }, 1, "shape", { clickSize, dragThreshold: 4 });
      const click = draw.finish(1, { x: 10, y: 20 });
      expect(click?.kind).toBe("click");
      draw.start(document, tool, { x: 200, y: 150 }, 2, "drag");
      const result = draw.finish(2, { x: 20, y: 30 });
      expect(result?.kind).toBe("drag");
      const session = createSketchSession(document);
      session.documentStore.getState().applyChange(result!.change);
      const saved = session.documentStore.getState().getDocument();
      const item = saved.items[0];
      expect(item.name).toBe(tool.label);
      expect(item.transform.e).toBe(20);
      expect(item.transform.f).toBe(30);
      if (isEditableVectorItem(item)) {
        const bounds = resolveSvgLocalBounds(item);
        expect(bounds.x).toBeCloseTo(0);
        expect(bounds.y).toBeCloseTo(0);
        expect(bounds.width).toBeCloseTo(180);
        expect(bounds.height).toBeCloseTo(120);
        expect(item.vectorPaths[0].d.endsWith("Z")).toBe(true);
        expect(item.geometryPaths).toEqual(item.vectorPaths.map(path => path.d));
      } else {
        expect(item.type).toBe("polygon");
      }
      const exported = toDesignNextBoxes(saved);
      expect(exported.boxes).toHaveLength(1);
      expect(JSON.stringify(exported.boxes)).not.toContain("NaN");
      session.documentStore.getState().undo();
      expect(session.documentStore.getState().getDocument().items).toHaveLength(0);
      session.documentStore.getState().redo();
      expect(session.documentStore.getState().getDocument().items).toEqual(saved.items);
      session.dispose();
    });
    it(`${tool.id}: rejects invalid dimensions`, () => {
      expect(() => tool.createItem({ id: "bad", center: { x: 0, y: 0 }, size: { width: 0, height: 100 } })).toThrow();
    });
  }
});
