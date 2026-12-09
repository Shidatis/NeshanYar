import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { createCornerResizePointerController } from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import { beginCornerResizeDrag } from "./cornerResizeDrag";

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
  it.each([
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
    "top",
    "right",
    "bottom",
    "left",
  ] as const)(
    "preserves proportions with Shift for the %s handle in preview and commit",
    (handle) => {
      const document = createDocument();
      const controller = createCornerResizePointerController();
      const boundsOf = (doc: SketchDocument) =>
        beginCornerResizeDrag(doc, ["rect-1"], handle)!.initialBounds;
      const initial = boundsOf(document);
      const point = {
        x: initial.x + initial.width * (handle.includes("left") ? -1.3 : 2.3),
        y: initial.y + initial.height * (handle.includes("top") ? -0.4 : 1.4),
      };
      controller.start(document, ["rect-1"], handle, 1);
      const shifted = { ...modifiers, shiftKey: true };
      const preview = controller.preview(1, point, shifted)!;
      const bounds = boundsOf(preview);
      expect(bounds.width / bounds.height).toBeCloseTo(
        initial.width / initial.height,
      );
      expect(bounds.width).not.toBeCloseTo(initial.width);

      // Releasing Shift during the same drag restores unconstrained resizing.
      const free = boundsOf(controller.preview(1, point, modifiers)!);
      expect(free.width / free.height).not.toBeCloseTo(
        initial.width / initial.height,
      );

      const store = createSketchDocumentStore(document);
      store.getState().applyChange(controller.finish(1, point, shifted)!);
      expect(store.getState().getDocument()).toEqual(preview);
      expect(store.getState().history.past).toHaveLength(1);
      store.getState().undo();
      expect(store.getState().getDocument()).toEqual(document);
      store.getState().redo();
      expect(store.getState().getDocument()).toEqual(preview);
    },
  );

  it.each([false, true])(
    "keeps the center fixed with Alt (Shift: %s)",
    (shiftKey) => {
      const { document, controller } = startDrag();
      const boundsOf = (doc: SketchDocument) =>
        beginCornerResizeDrag(doc, ["rect-1"], "bottom-right")!.initialBounds;
      const initial = boundsOf(document);
      const bounds = boundsOf(
        controller.preview(1, { x: 500, y: 400 }, { shiftKey, altKey: true })!,
      );
      expect(bounds.x + bounds.width / 2).toBeCloseTo(
        initial.x + initial.width / 2,
      );
      expect(bounds.y + bounds.height / 2).toBeCloseTo(
        initial.y + initial.height / 2,
      );
      if (shiftKey)
        expect(bounds.width / bounds.height).toBeCloseTo(
          initial.width / initial.height,
        );
    },
  );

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

  it.each(["top", "right", "bottom", "left"] as const)(
    "commits %s handle resize with one undo",
    (handle) => {
      const document = createDocument();
      const store = createSketchDocumentStore(document);

      const controller = createCornerResizePointerController();

      const drag = beginCornerResizeDrag(document, ["rect-1"], handle);

      expect(drag).not.toBeNull();

      const bounds = drag!.initialBounds;

      const point = {
        top: {
          x: bounds.x + bounds.width / 2,
          y: bounds.y - 30,
        },
        right: {
          x: bounds.x + bounds.width + 40,
          y: bounds.y + bounds.height / 2,
        },
        bottom: {
          x: bounds.x + bounds.width / 2,
          y: bounds.y + bounds.height + 30,
        },
        left: {
          x: bounds.x - 40,
          y: bounds.y + bounds.height / 2,
        },
      }[handle];

      expect(controller.start(document, ["rect-1"], handle, 1)).toBe(true);

      const preview = controller.preview(1, point, {
        shiftKey: false,
        altKey: false,
      });

      expect(preview).not.toBeNull();
      expect(preview).not.toBe(document);

      const change = controller.finish(1, point, {
        shiftKey: false,
        altKey: false,
      });

      expect(change).not.toBeNull();

      store.getState().applyChange(change!);

      expect(store.getState().history.past).toHaveLength(1);

      store.getState().undo();

      expect(store.getState().getDocument()).toEqual(document);
    },
  );
});
