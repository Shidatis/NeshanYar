import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import {
  createMoveSelectionPointerController,
  resolveMoveSelectionIds,
} from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";

function createDocument(): SketchDocument {
  return {
    id: "move-pointer-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Move Pointer Test",
    page: { width: 800, height: 600 },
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
    ],
  };
}

function startMove() {
  const document = createDocument();
  const controller = createMoveSelectionPointerController();

  expect(
    controller.start(document, ["rect-a", "rect-b"], { x: 100, y: 100 }, 1),
  ).toBe(true);

  return { document, controller };
}

describe("Move Selection Pointer", () => {
  it("preserves group selection when clicking a selected item", () => {
    expect(resolveMoveSelectionIds("rect-a", ["rect-a", "rect-b"])).toEqual([
      "rect-a",
      "rect-b",
    ]);
  });

  it("selects only a newly clicked item", () => {
    expect(resolveMoveSelectionIds("rect-b", ["rect-a"])).toEqual(["rect-b"]);
  });

  it("starts a valid move", () => {
    const { controller } = startMove();

    expect(controller.isActive()).toBe(true);
  });

  it("does not treat tiny movement as drag", () => {
    const { document, controller } = startMove();

    expect(controller.preview(1, { x: 102, y: 101 })).toBe(document);

    expect(controller.finish(1, { x: 102, y: 101 })).toEqual({
      didDrag: false,
      change: null,
    });
  });

  it("moves all selected shapes in preview", () => {
    const { document, controller } = startMove();

    const preview = controller.preview(1, { x: 160, y: 130 });

    expect(preview).not.toBeNull();

    for (const index of [0, 1]) {
      expect(preview!.items[index].transform.e).toBe(
        document.items[index].transform.e + 60,
      );

      expect(preview!.items[index].transform.f).toBe(
        document.items[index].transform.f + 30,
      );
    }
  });

  it("commits one undo step for a group move", () => {
    const { document, controller } = startMove();
    const store = createSketchDocumentStore(document);

    controller.preview(1, { x: 160, y: 130 });

    const result = controller.finish(1, { x: 180, y: 150 });

    expect(result?.didDrag).toBe(true);
    expect(result?.change).not.toBeNull();

    store.getState().applyChange(result!.change!);

    expect(store.getState().history.past).toHaveLength(1);

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(document);
  });

  it("ignores other pointer IDs", () => {
    const { controller } = startMove();

    expect(controller.preview(2, { x: 200, y: 200 })).toBeNull();

    expect(controller.finish(2, { x: 200, y: 200 })).toBeNull();

    expect(controller.isActive()).toBe(true);
  });

  it("cancels without committing", () => {
    const { controller } = startMove();

    controller.preview(1, { x: 180, y: 150 });

    expect(controller.cancel(1)).toBe(true);

    expect(controller.finish(1, { x: 180, y: 150 })).toBeNull();

    expect(controller.isActive()).toBe(false);
  });
});

describe("Move configurable drag threshold", () => {
  it.each([8, 4, 2])("uses threshold %s for preview and finish", (threshold) => {
    for (const distance of [threshold - 0.1, threshold + 0.1]) {
      const document = createDocument();
      const controller = createMoveSelectionPointerController();
      expect(controller.start(document, ["rect-a"], { x: 0, y: 0 }, 1, threshold)).toBe(true);
      const preview = controller.preview(1, { x: distance, y: 0 });
      expect(preview === document).toBe(distance < threshold);
      const result = controller.finish(1, { x: distance, y: 0 });
      expect(result?.didDrag).toBe(distance >= threshold);
      expect(result?.change === null).toBe(distance < threshold);
    }
  });

  it("keeps the default threshold at four document units", () => {
    for (const distance of [3.9, 4.1]) {
      const controller = createMoveSelectionPointerController();
      controller.start(createDocument(), ["rect-a"], { x: 0, y: 0 }, 1);
      expect(controller.finish(1, { x: distance, y: 0 })?.didDrag).toBe(distance > 4);
    }
  });

  it.each([0, -1, NaN, Infinity, -Infinity])("rejects invalid threshold %s without starting a gesture", (threshold) => {
    const controller = createMoveSelectionPointerController();
    expect(controller.start(createDocument(), ["rect-a"], { x: 0, y: 0 }, 1, threshold)).toBe(false);
    expect(controller.isActive()).toBe(false);
    expect(controller.start(createDocument(), ["rect-a"], { x: 0, y: 0 }, 1, 4)).toBe(true);
  });

  it("captures the threshold at start and retains it until the gesture ends", () => {
    const document = createDocument();
    const controller = createMoveSelectionPointerController();
    let threshold = 8;
    controller.start(document, ["rect-a"], { x: 0, y: 0 }, 1, threshold);
    threshold = 2;
    expect(controller.start(document, ["rect-a"], { x: 0, y: 0 }, 2, threshold)).toBe(false);
    expect(controller.preview(1, { x: 7.9, y: 0 })).toBe(document);
    expect(controller.finish(1, { x: 7.9, y: 0 })?.didDrag).toBe(false);
    controller.start(document, ["rect-a"], { x: 0, y: 0 }, 2, threshold);
    expect(controller.finish(2, { x: 2.1, y: 0 })?.didDrag).toBe(true);
  });
});
