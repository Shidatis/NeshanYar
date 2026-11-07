import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import {
  beginMoveSelectionDrag,
  getMoveSelectionDragDelta,
  getMoveSelectionDragPreview,
} from "./moveSelectionDrag";

function createDocument(): SketchDocument {
  return {
    id: "move-drag-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Move Drag Test",
    page: { width: 1000, height: 800 },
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

function createDrag(
  document = createDocument(),
  selectedIds = ["rect-a", "rect-b"],
) {
  const drag = beginMoveSelectionDrag(document, selectedIds, {
    x: 100,
    y: 100,
  });

  if (!drag) {
    throw new Error("Expected move drag");
  }

  return drag;
}

describe("Move Selection Drag", () => {
  it("captures the original document", () => {
    const document = createDocument();
    const drag = createDrag(document);

    expect(drag.initialDocument).toBe(document);

    expect(drag.selectedIds).toEqual(["rect-a", "rect-b"]);

    expect(drag.startPoint).toEqual({
      x: 100,
      y: 100,
    });
  });

  it("calculates total pointer movement", () => {
    const drag = createDrag();

    expect(getMoveSelectionDragDelta(drag, { x: 180, y: 140 })).toEqual({
      dx: 80,
      dy: 40,
    });
  });

  it("moves multiple selected objects", () => {
    const document = createDocument();
    const drag = createDrag(document);

    const preview = getMoveSelectionDragPreview(drag, { x: 160, y: 130 });

    for (const index of [0, 1]) {
      expect(preview.items[index].transform.e).toBe(
        document.items[index].transform.e + 60,
      );

      expect(preview.items[index].transform.f).toBe(
        document.items[index].transform.f + 30,
      );
    }

    expect(preview.items[2]).toBe(document.items[2]);
  });

  it("always previews from original positions", () => {
    const document = createDocument();
    const drag = createDrag(document);

    getMoveSelectionDragPreview(drag, { x: 160, y: 130 });

    const second = getMoveSelectionDragPreview(drag, { x: 180, y: 150 });

    expect(second.items[0].transform.e).toBe(
      document.items[0].transform.e + 80,
    );

    expect(second.items[0].transform.f).toBe(
      document.items[0].transform.f + 50,
    );
  });

  it("preserves original document", () => {
    const document = createDocument();
    const original = structuredClone(document);

    const drag = createDrag(document);

    getMoveSelectionDragPreview(drag, { x: 200, y: 200 });

    expect(document).toEqual(original);
  });

  it("returns original document without movement", () => {
    const document = createDocument();
    const drag = createDrag(document);

    expect(getMoveSelectionDragPreview(drag, { x: 100, y: 100 })).toBe(
      document,
    );
  });

  it("does not start without a valid selection", () => {
    const document = createDocument();

    expect(beginMoveSelectionDrag(document, [], { x: 100, y: 100 })).toBeNull();

    expect(
      beginMoveSelectionDrag(document, ["missing-item"], { x: 100, y: 100 }),
    ).toBeNull();
  });

  it("rejects invalid pointer coordinates", () => {
    const document = createDocument();

    expect(
      beginMoveSelectionDrag(document, ["rect-a"], { x: NaN, y: 100 }),
    ).toBeNull();
  });
});
