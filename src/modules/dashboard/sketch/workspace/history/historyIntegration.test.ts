import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizeDrag";

function createDocument(): SketchDocument {
  return {
    id: "history-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "History Integration Test",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "rectangle-1",
        center: { x: 300, y: 200 },
      }),
    ],
  };
}

function commitResize(
  store: ReturnType<typeof createSketchDocumentStore>,
  offsetX: number,
  offsetY: number,
) {
  const document = store.getState().getDocument();

  const drag = beginCornerResizeDrag(document, ["rectangle-1"], "bottom-right");

  if (!drag) {
    throw new Error("Could not start resize");
  }

  const change = getCornerResizeDragChange(
    drag,
    {
      x: drag.initialBounds.x + drag.initialBounds.width + offsetX,
      y: drag.initialBounds.y + drag.initialBounds.height + offsetY,
    },
    { lockAspectRatio: false },
  );

  if (!change) {
    throw new Error("Expected resize change");
  }

  store.getState().applyChange(change);
}

describe("History Integration", () => {
  it("creates separate undo steps for consecutive resizes", () => {
    const store = createSketchDocumentStore(createDocument());

    commitResize(store, 50, 30);
    const firstResize = store.getState().getDocument();

    commitResize(store, 40, 20);

    expect(store.getState().history.past).toHaveLength(2);

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(firstResize);
  });

  it("restores the initial document after two undos", () => {
    const initialDocument = createDocument();
    const store = createSketchDocumentStore(initialDocument);

    commitResize(store, 50, 30);
    commitResize(store, 40, 20);

    store.getState().undo();
    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(initialDocument);

    expect(store.getState().history.future).toHaveLength(2);
  });

  it("clears redo history after a new committed resize", () => {
    const store = createSketchDocumentStore(createDocument());

    commitResize(store, 50, 30);
    commitResize(store, 40, 20);

    store.getState().undo();

    expect(store.getState().history.future).toHaveLength(1);

    commitResize(store, 70, 10);

    expect(store.getState().history.future).toHaveLength(0);
  });

  it("does not create history for unchanged dimensions", () => {
    const store = createSketchDocumentStore(createDocument());

    const drag = beginCornerResizeDrag(
      store.getState().getDocument(),
      ["rectangle-1"],
      "bottom-right",
    );

    expect(drag).not.toBeNull();

    const bounds = drag!.initialBounds;

    const change = getCornerResizeDragChange(
      drag!,
      {
        x: bounds.x + bounds.width,
        y: bounds.y + bounds.height,
      },
      { lockAspectRatio: false },
    );

    expect(change).toBeNull();

    expect(store.getState().history.past).toHaveLength(0);
  });
});
