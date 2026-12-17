import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  toDocumentUnit,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { translationMatrix } from "@/modules/dashboard/sketch/domain/transform/matrix";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createSketchEditorStore } from "@/modules/dashboard/sketch/store/Editor.store";

import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";

function createDocument(): SketchDocument {
  const createRectangle = (id: string) => ({
    ...rectangleDefinition.create({
      id,
      center: { x: 50, y: 50 },
    }),
    size: { width: 100, height: 100 },
    transform: translationMatrix(0, 0),
  });

  return {
    id: "selection-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Selection Test",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [createRectangle("bottom"), createRectangle("top")],
  };
}

describe("Canvas Selection", () => {
  it("selects a nested member directly only with deep selection", () => {
    const document = createDocument();
    const shape = document.items[1];
    document.items = [
      document.items[0],
      { ...shape, parentId: "inner" },
      {
        id: "inner",
        type: "group",
        name: "Inner",
        visible: true,
        parentId: "outer",
        transform: translationMatrix(0, 0),
      },
      {
        id: "outer",
        type: "group",
        name: "Outer",
        visible: true,
        parentId: null,
        transform: translationMatrix(0, 0),
      },
    ];
    const store = createSketchEditorStore();
    selectAtDocumentPoint(document, { x: 50, y: 50 }, store.getState());
    expect(store.getState().selectedIds).toEqual(["outer"]);
    selectAtDocumentPoint(
      document,
      { x: 50, y: 50 },
      store.getState(),
      false,
      1,
      true,
    );
    expect(store.getState().selectedIds).toEqual(["inner"]);
    selectAtDocumentPoint(document, {x: 50, y: 50}, store.getState(), false, 1, true);
    expect(store.getState().selectedIds).toEqual(["top"]);
    selectAtDocumentPoint(
      document,
      { x: 50, y: 50 },
      store.getState(),
      true,
      1,
      true,
    );
    expect(store.getState().selectedIds).toEqual([]);
  });
  it("cycles overlapping objects with Alt", () => {
    const doc = createDocument();
    const store = createSketchEditorStore();
    for (const id of ["top", "bottom", "top"]) {
      selectAtDocumentPoint(doc, { x: 50, y: 50 }, store.getState(), false, 1, false, true);
      expect(store.getState().selectedIds).toEqual([id]);
    }
  });

  it("selects the topmost item", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    const result = selectAtDocumentPoint(
      document,
      { x: 50, y: 50 },
      store.getState(),
    );

    expect(result).toBe("top");
    expect(store.getState().selectedIds).toEqual(["top"]);
  });

  it("clears selection on empty space", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    store.getState().selectItems(["top"]);

    const result = selectAtDocumentPoint(
      document,
      { x: 500, y: 500 },
      store.getState(),
    );

    expect(result).toBeNull();
    expect(store.getState().selectedIds).toEqual([]);
  });

  it("selects legacy shapes without fill and stroke", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    const item = document.items[1];

    if (item.type !== "rectangle") {
      throw new Error("Expected rectangle");
    }

    // Simulate a legacy document item.
    document.items[1] = {
      ...item,
      fill: null,
      stroke: null,
    };

    selectAtDocumentPoint(document, { x: 50, y: 50 }, store.getState());

    expect(store.getState().selectedIds).toEqual(["top"]);
  });

  it("skips hidden top layers", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    document.items[1].visible = false;

    selectAtDocumentPoint(document, { x: 50, y: 50 }, store.getState());

    expect(store.getState().selectedIds).toEqual(["bottom"]);
  });

  it("selects shapes with the default numeric outline", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    const item = document.items[1];

    if (item.type !== "rectangle") {
      throw new Error("Expected rectangle");
    }

    expect(item.fill).toBeNull();
    expect(item.stroke?.color).toBe("#111");
    expect(item.stroke?.width).toBe(toDocumentUnit(0.2, "mm"));

    selectAtDocumentPoint(document, { x: 50, y: 50 }, store.getState());

    expect(store.getState().selectedIds).toEqual(["top"]);
  });

  it("adds another item with Shift + Click", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    // Move the top item away from the bottom.
    document.items[1] = {
      ...document.items[1],
      transform: translationMatrix(200, 0),
    };

    selectAtDocumentPoint(document, { x: 50, y: 50 }, store.getState());

    selectAtDocumentPoint(document, { x: 250, y: 50 }, store.getState(), true);

    expect(store.getState().selectedIds).toEqual(["bottom", "top"]);
  });

  it("removes selected item with Shift + Click", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    store.getState().selectItems(["bottom", "top"]);

    selectAtDocumentPoint(document, { x: 50, y: 50 }, store.getState(), true);

    // The topmost overlapping item is toggled off.
    expect(store.getState().selectedIds).toEqual(["bottom"]);
  });

  it("preserves selection on empty Shift + Click", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    store.getState().selectItems(["bottom"]);

    selectAtDocumentPoint(document, { x: 500, y: 500 }, store.getState(), true);

    expect(store.getState().selectedIds).toEqual(["bottom"]);
  });

  it("replaces multi-selection with normal click", () => {
    const document = createDocument();
    const store = createSketchEditorStore();

    store.getState().selectItems(["bottom", "top"]);

    selectAtDocumentPoint(document, { x: 50, y: 50 }, store.getState());

    expect(store.getState().selectedIds).toEqual(["top"]);
  });
});
