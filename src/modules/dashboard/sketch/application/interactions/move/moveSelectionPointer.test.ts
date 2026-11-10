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
