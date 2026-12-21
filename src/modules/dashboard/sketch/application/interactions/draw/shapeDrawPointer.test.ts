import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { SHAPE_DRAW_TOOLS } from "@/modules/dashboard/sketch/tools/shapeDrawTools";
import { rectangleTool } from "@/modules/dashboard/sketch/tools/rectangle";

import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { createShapeDrawPointerController } from "./shapeDrawPointer";

const START = { x: 100, y: 150 };
const END = { x: 260, y: 230 };

function createDocument(): SketchDocument {
  return {
    id: "shape-draw-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Shape Draw Test",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "existing-rect",
        center: { x: 500, y: 400 },
      }),
    ],
  };
}

function startDraw() {
  const document = createDocument();

  const controller = createShapeDrawPointerController();

  expect(controller.start(document, rectangleTool, START, 1, "new-rect")).toBe(
    true,
  );

  return { document, controller };
}

describe("Shape Draw Pointer Controller", () => {
  it("creates a circle beyond the page", () => {
    const tool = SHAPE_DRAW_TOOLS.find((tool) => tool.id === "circle")!;
    const controller = createShapeDrawPointerController();
    expect(controller.start(createDocument(), tool, { x: 1000, y: 1000 }, 1, "circle")).toBe(true);
    const item = controller.finish(1, { x: 1100, y: 1100 })?.change.add?.[0]?.item;
    expect(item?.type).toBe("ellipse");
    if (item?.type !== "ellipse") throw new Error("Expected circular ellipse");
    expect(item.size.width).toBe(item.size.height);
    expect(item.transform.e).toBeGreaterThan(800);
    expect(item.transform.f).toBeGreaterThan(600);
  });

  it.each([
    [{ x: -150, y: 100 }, { x: -50, y: 200 }],
    [{ x: -50, y: -50 }, { x: 50, y: 50 }],
    [{ x: 900, y: 700 }, { x: 1000, y: 800 }],
  ])("draws outside or across the page boundary", (start, end) => {
    const controller = createShapeDrawPointerController();
    expect(controller.start(createDocument(), rectangleTool, start, 1, "outside")).toBe(true);
    const result = controller.finish(1, end);
    const item = result?.change.add?.[0]?.item;
    expect(item?.transform.e).toBe(start.x);
    expect(item?.transform.f).toBe(start.y);
  });

  it("starts one drawing session", () => {
    const { document, controller } = startDraw();

    expect(controller.isActive()).toBe(true);

    expect(
      controller.start(document, rectangleTool, START, 2, "another-rect"),
    ).toBe(false);
  });

  it("creates exact rectangle geometry", () => {
    const { controller } = startDraw();

    const result = controller.finish(1, END);

    expect(result).not.toBeNull();
    expect(result!.itemId).toBe("new-rect");

    const item = result!.change.add?.[0]?.item;

    expect(item?.type).toBe("rectangle");

    if (item?.type !== "rectangle") {
      throw new Error("Expected rectangle");
    }

    expect(item.size).toEqual({
      width: 160,
      height: 80,
    });

    expect(item.transform.e).toBe(100);
    expect(item.transform.f).toBe(150);
  });

  it.each([
    [
      { x: 100, y: 150 },
      { x: 260, y: 230 },
    ],
    [
      { x: 260, y: 230 },
      { x: 100, y: 150 },
    ],
    [
      { x: 260, y: 150 },
      { x: 100, y: 230 },
    ],
    [
      { x: 100, y: 230 },
      { x: 260, y: 150 },
    ],
  ])("supports drawing in either direction", (startPoint, endPoint) => {
    const document = createDocument();
    const controller = createShapeDrawPointerController();

    expect(
      controller.start(document, rectangleTool, startPoint, 1, "reverse-rect"),
    ).toBe(true);

    const result = controller.finish(1, endPoint);

    const item = result?.change.add?.[0]?.item;

    if (item?.type !== "rectangle") {
      throw new Error("Expected rectangle");
    }

    expect(item.size).toEqual({
      width: 160,
      height: 80,
    });

    expect(item.transform.e).toBe(100);
    expect(item.transform.f).toBe(150);
  });

  it("previews without changing the source or history", () => {
    const { document, controller } = startDraw();

    const store = createSketchDocumentStore(document);

    const preview = controller.preview(1, END);

    expect(preview).not.toBeNull();
    expect(preview).not.toBe(document);
    expect(preview!.items).toHaveLength(2);

    expect(preview!.items[0]).toBe(document.items[0]);

    expect(preview!.items[1].id).toBe("new-rect");

    expect(document.items).toHaveLength(1);

    expect(store.getState().getDocument()).toBe(document);

    expect(store.getState().history.past).toHaveLength(0);
  });

  it("recalculates every preview from the original document", () => {
    const { document, controller } = startDraw();

    const first = controller.preview(1, { x: 180, y: 190 });

    const second = controller.preview(1, END);

    expect(first?.items).toHaveLength(2);
    expect(second?.items).toHaveLength(2);

    expect(document.items).toHaveLength(1);

    const firstItem = first?.items[1];
    const secondItem = second?.items[1];

    if (firstItem?.type !== "rectangle" || secondItem?.type !== "rectangle") {
      throw new Error("Expected rectangles");
    }

    expect(firstItem.id).toBe("new-rect");
    expect(secondItem.id).toBe("new-rect");

    expect(firstItem.size).toEqual({
      width: 80,
      height: 40,
    });

    expect(secondItem.size).toEqual({
      width: 160,
      height: 80,
    });
  });

  it("rejects zero-sized and tiny rectangles", () => {
    const { document, controller } = startDraw();

    expect(
      controller.preview(1, {
        x: 100,
        y: 210,
      }),
    ).toBe(document);

    expect(
      controller.finish(1, {
        x: 100,
        y: 210,
      }),
    ).toBeNull();

    const second = createShapeDrawPointerController();

    second.start(document, rectangleTool, START, 2, "tiny-rect");

    expect(
      second.finish(2, {
        x: 100.5,
        y: 200,
      }),
    ).toBeNull();
  });

  it("commits one change and supports undo/redo", () => {
    const { document, controller } = startDraw();

    const store = createSketchDocumentStore(document);

    controller.preview(1, { x: 180, y: 190 });

    controller.preview(1, END);

    const result = controller.finish(1, END);

    expect(result).not.toBeNull();

    store.getState().applyChange(result!.change);

    const committed = store.getState().getDocument();

    expect(committed.items).toHaveLength(2);
    expect(committed.items[1].id).toBe("new-rect");

    expect(store.getState().history.past).toHaveLength(1);

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(document);

    store.getState().redo();

    expect(store.getState().getDocument()).toEqual(committed);
  });

  it("cannot commit the same pointer twice", () => {
    const { controller } = startDraw();

    expect(controller.finish(1, END)).not.toBeNull();

    expect(controller.finish(1, END)).toBeNull();

    expect(controller.isActive()).toBe(false);
  });

  it("ignores unrelated pointer IDs", () => {
    const { controller } = startDraw();

    expect(controller.preview(2, END)).toBeNull();
    expect(controller.finish(2, END)).toBeNull();
    expect(controller.cancel(2)).toBe(false);

    expect(controller.isActive()).toBe(true);

    expect(controller.finish(1, END)).not.toBeNull();
  });

  it("cancels without creating a change", () => {
    const { document, controller } = startDraw();

    const store = createSketchDocumentStore(document);

    controller.preview(1, END);

    expect(controller.cancel(1)).toBe(true);
    expect(controller.isActive()).toBe(false);

    expect(controller.finish(1, END)).toBeNull();

    expect(store.getState().getDocument()).toBe(document);

    expect(store.getState().history.past).toHaveLength(0);
  });

  it("rejects duplicate IDs and invalid starting points", () => {
    const document = createDocument();
    const controller = createShapeDrawPointerController();

    expect(
      controller.start(document, rectangleTool, START, 1, "existing-rect"),
    ).toBe(false);

    expect(
      controller.start(
        document,
        rectangleTool,
        { x: NaN, y: 150 },
        1,
        "invalid-rect",
      ),
    ).toBe(false);

    expect(controller.isActive()).toBe(false);
  });
});
