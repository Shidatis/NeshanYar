import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type Point,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import {
  beginRotationDrag,
  getRotationDragChange,
  getRotationDragPreview,
} from "./rotationDrag";

function createDocument(): SketchDocument {
  return {
    id: "rotation-drag-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Rotation Drag Test",
    page: { width: 1200, height: 800 },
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
  // Obtain the shared bounds through a
  // preliminary drag with a valid point.
  const preliminary = beginRotationDrag(document, selectedIds, {
    x: -1000,
    y: -1000,
  });

  if (!preliminary) {
    throw new Error("Expected rotation bounds");
  }

  const startPoint = {
    x: preliminary.center.x + preliminary.initialBounds.width,
    y: preliminary.center.y,
  };

  const drag = beginRotationDrag(document, selectedIds, startPoint);

  if (!drag) {
    throw new Error("Expected rotation drag");
  }

  return drag;
}

function pointAtAngle(
  drag: ReturnType<typeof createDrag>,
  degrees: number,
): Point {
  const radius = Math.max(drag.initialBounds.width, drag.initialBounds.height);

  const radians = (degrees * Math.PI) / 180;

  return {
    x: drag.center.x + Math.cos(radians) * radius,
    y: drag.center.y + Math.sin(radians) * radius,
  };
}

describe("Rotation Drag", () => {
  it("captures the original document and selection", () => {
    const document = createDocument();
    const selectedIds = ["rect-a", "rect-b"];

    const drag = createDrag(document, selectedIds);

    expect(drag.initialDocument).toBe(document);

    expect(drag.selectedIds).toEqual(selectedIds);

    expect(drag.selectedIds).not.toBe(selectedIds);

    expect(drag.center).toEqual({
      x: drag.initialBounds.x + drag.initialBounds.width / 2,
      y: drag.initialBounds.y + drag.initialBounds.height / 2,
    });
  });

  it("rejects empty selection", () => {
    expect(
      beginRotationDrag(createDocument(), [], { x: 100, y: 100 }),
    ).toBeNull();
  });

  it("rejects invalid starting points", () => {
    expect(
      beginRotationDrag(createDocument(), ["rect-a"], { x: NaN, y: 100 }),
    ).toBeNull();
  });

  it("rejects starting rotation at the pivot", () => {
    const document = createDocument();
    const drag = createDrag(document, ["rect-a"]);

    expect(beginRotationDrag(document, ["rect-a"], drag.center)).toBeNull();
  });

  it("does not create a change without rotation", () => {
    const document = createDocument();
    const drag = createDrag(document);

    expect(getRotationDragChange(drag, drag.startPoint)).toBeNull();

    expect(getRotationDragPreview(drag, drag.startPoint)).toBe(document);
  });

  it("rotates selected items in preview", () => {
    const document = createDocument();
    const drag = createDrag(document);

    const preview = getRotationDragPreview(drag, pointAtAngle(drag, 90));

    expect(preview).not.toBe(document);

    expect(preview.items[0].transform).not.toEqual(document.items[0].transform);

    expect(preview.items[1].transform).not.toEqual(document.items[1].transform);

    // Unselected item stays unchanged.
    expect(preview.items[2]).toBe(document.items[2]);
  });

  it("always previews from the original document", () => {
    const document = createDocument();
    const drag = createDrag(document);

    getRotationDragPreview(drag, pointAtAngle(drag, 30));

    const first = getRotationDragPreview(drag, pointAtAngle(drag, 90));

    const second = getRotationDragPreview(drag, pointAtAngle(drag, 90));

    expect(first).toEqual(second);
    expect(drag.initialDocument).toBe(document);
  });

  it("produces identical preview and operation results", () => {
    const drag = createDrag();
    const pointer = pointAtAngle(drag, 45);

    const change = getRotationDragChange(drag, pointer);

    expect(change).not.toBeNull();

    const expected = applyDocumentChange(drag.initialDocument, change!);

    const preview = getRotationDragPreview(drag, pointer);

    expect(preview).toEqual(expected);
  });

  it("commits group rotation as one Undo step", () => {
    const document = createDocument();
    const store = createSketchDocumentStore(document);
    const drag = createDrag(document);

    // Multiple previews do not affect History.
    getRotationDragPreview(drag, pointAtAngle(drag, 30));

    getRotationDragPreview(drag, pointAtAngle(drag, 60));

    expect(store.getState().history.past).toHaveLength(0);

    const change = getRotationDragChange(drag, pointAtAngle(drag, 90));

    expect(change).not.toBeNull();

    store.getState().applyChange(change!);

    expect(store.getState().history.past).toHaveLength(1);

    const rotated = store.getState().getDocument();

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(document);

    store.getState().redo();

    expect(store.getState().getDocument()).toEqual(rotated);
  });

  it("does not mutate the original document", () => {
    const document = createDocument();
    const original = structuredClone(document);
    const drag = createDrag(document);

    getRotationDragPreview(drag, pointAtAngle(drag, 90));

    expect(document).toEqual(original);
  });
});
