import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { createCornerResizePointerController } from "@/modules/dashboard/sketch/application/interactions/cornerResizePointer";

function createDocument(): SketchDocument {
  return {
    id: "pointer-resize-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Pointer Resize Test",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "rect-1",
        center: { x: 300, y: 200 },
      }),
    ],
  };
}

const modifiers = {
  shiftKey: false,
  altKey: false,
};

function startDrag() {
  const document = createDocument();
  const controller = createCornerResizePointerController();

  expect(controller.start(document, ["rect-1"], "bottom-right", 1)).toBe(true);

  return { document, controller };
}

describe("Corner Resize Pointer", () => {
  it("starts only with a valid selection", () => {
    const controller = createCornerResizePointerController();

    expect(controller.start(createDocument(), [], "bottom-right", 1)).toBe(
      false,
    );

    expect(controller.isActive()).toBe(false);
  });

  it("ignores events from another pointer", () => {
    const { controller } = startDrag();

    expect(controller.preview(2, { x: 500, y: 400 }, modifiers)).toBeNull();

    expect(controller.finish(2, { x: 500, y: 400 }, modifiers)).toBeNull();

    expect(controller.isActive()).toBe(true);
  });

  it("previews without changing the original", () => {
    const { document, controller } = startDrag();
    const store = createSketchDocumentStore(document);

    const preview = controller.preview(1, { x: 500, y: 400 }, modifiers);

    expect(preview).not.toBeNull();
    expect(preview).not.toBe(document);

    expect(store.getState().getDocument()).toBe(document);

    expect(store.getState().history.past).toHaveLength(0);
  });

  it("finishes only once and creates one undo", () => {
    const { document, controller } = startDrag();
    const store = createSketchDocumentStore(document);

    controller.preview(1, { x: 500, y: 400 }, modifiers);

    const change = controller.finish(1, { x: 500, y: 400 }, modifiers);

    expect(change).not.toBeNull();

    store.getState().applyChange(change!);

    expect(store.getState().history.past).toHaveLength(1);

    expect(controller.finish(1, { x: 600, y: 500 }, modifiers)).toBeNull();

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(document);
  });

  it("cancels without committing any change", () => {
    const { controller } = startDrag();

    controller.preview(1, { x: 500, y: 400 }, modifiers);

    expect(controller.cancel(1)).toBe(true);
    expect(controller.isActive()).toBe(false);

    expect(controller.finish(1, { x: 500, y: 400 }, modifiers)).toBeNull();
  });
});
