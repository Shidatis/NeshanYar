import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { createMarqueePointerController } from "@/modules/dashboard/sketch/application/interactions/marquee/marqueePointer";

import { createMoveSelectionPointerController } from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";

import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizeDrag";

function createDocument(page = { width: 1200, height: 800 }): SketchDocument {
  return {
    id: "canvas-integration-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Canvas Integration Test",
    page,
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "rect-a",
        center: { x: 150, y: 200 },
      }),
      rectangleDefinition.create({
        id: "rect-b",
        center: { x: 450, y: 200 },
      }),
      rectangleDefinition.create({
        id: "rect-c",
        center: { x: 750, y: 200 },
      }),
    ],
  };
}

function selectFirstTwo(document: SketchDocument) {
  const marquee = createMarqueePointerController();

  expect(marquee.start(document, { x: 10, y: 10 }, 1)).toBe(true);

  const result = marquee.finish(1, { x: 600, y: 400 });

  expect(result?.ids).toEqual(["rect-a", "rect-b"]);

  return result!.ids;
}

describe.each([{ width: 1200, height: 800 }, { width: 1, height: 1 }])("Canvas Interaction Integration page %o", (page) => {
  it("selects shapes with marquee before moving", () => {
    const document = createDocument(page);
    const selectedIds = selectFirstTwo(document);

    const controller = createMoveSelectionPointerController();

    expect(controller.start(document, selectedIds, { x: 150, y: 200 }, 2)).toBe(
      true,
    );

    const preview = controller.preview(2, { x: 200, y: 230 });

    expect(preview).not.toBeNull();

    expect(preview!.items[0].transform.e).toBe(
      document.items[0].transform.e + 50,
    );

    expect(preview!.items[1].transform.e).toBe(
      document.items[1].transform.e + 50,
    );

    expect(preview!.items[2]).toBe(document.items[2]);
  });

  it("records Move and Resize as separate undo steps", () => {
    const initial = createDocument(page);
    const store = createSketchDocumentStore(initial);

    const selectedIds = selectFirstTwo(initial);

    // First operation: Move
    const move = createMoveSelectionPointerController();

    expect(move.start(initial, selectedIds, { x: 150, y: 200 }, 2)).toBe(true);

    const moveResult = move.finish(2, { x: 200, y: 230 });

    expect(moveResult?.change).not.toBeNull();

    store.getState().applyChange(moveResult!.change!);

    const movedDocument = store.getState().getDocument();

    // Second operation: Resize
    const resize = beginCornerResizeDrag(
      movedDocument,
      selectedIds,
      "bottom-right",
    );

    expect(resize).not.toBeNull();

    const bounds = resize!.initialBounds;

    const resizeChange = getCornerResizeDragChange(
      resize!,
      {
        x: bounds.x + bounds.width + 50,
        y: bounds.y + bounds.height + 30,
      },
      { lockAspectRatio: false },
    );

    expect(resizeChange).not.toBeNull();

    store.getState().applyChange(resizeChange!);

    const finalDocument = store.getState().getDocument();

    expect(store.getState().history.past).toHaveLength(2);

    // Undo Resize
    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(movedDocument);

    // Undo Move
    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(initial);

    // Redo Move + Resize
    store.getState().redo();
    store.getState().redo();

    expect(store.getState().getDocument()).toEqual(finalDocument);
  });

  it("cancels Move without changing history", () => {
    const initial = createDocument(page);
    const store = createSketchDocumentStore(initial);

    const move = createMoveSelectionPointerController();

    move.start(initial, ["rect-a"], { x: 150, y: 200 }, 1);

    const preview = move.preview(1, { x: 250, y: 250 });

    expect(preview).not.toBe(initial);

    move.cancel(1);

    expect(store.getState().getDocument()).toEqual(initial);

    expect(store.getState().history.past).toHaveLength(0);

    expect(move.isActive()).toBe(false);
  });
});
