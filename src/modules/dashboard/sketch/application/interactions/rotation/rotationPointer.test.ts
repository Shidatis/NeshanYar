import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { createRotationPointerController } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPointer";

const selectedIds = ["rect-a", "rect-b"];

function createDocument(): SketchDocument {
  return {
    id: "rotation-pointer-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Rotation Pointer Test",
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

function getRotationPoints(document: SketchDocument) {
  const bounds = getSelectionGeometryBounds(
    document,
    selectedIds,
    resolveSketchGeometryBounds,
  );

  if (!bounds) {
    throw new Error("Expected selection bounds");
  }

  const center = {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  };

  const radius = bounds.width;

  return {
    start: {
      x: center.x + radius,
      y: center.y,
    },
    end: {
      x: center.x,
      y: center.y + radius,
    },
  };
}

function startRotation() {
  const document = createDocument();
  const points = getRotationPoints(document);

  const controller = createRotationPointerController();

  expect(controller.start(document, selectedIds, points.start, 1)).toBe(true);

  return {
    document,
    points,
    controller,
  };
}

describe("Rotation Pointer Controller", () => {
  it("starts a valid rotation session", () => {
    const { controller } = startRotation();

    expect(controller.isActive()).toBe(true);
  });

  it("rejects empty selection", () => {
    const document = createDocument();
    const controller = createRotationPointerController();

    expect(controller.start(document, [], { x: 500, y: 200 }, 1)).toBe(false);

    expect(controller.isActive()).toBe(false);
  });

  it("prevents a second active rotation", () => {
    const { document, points, controller } = startRotation();

    expect(controller.start(document, selectedIds, points.start, 2)).toBe(
      false,
    );

    expect(controller.isActive()).toBe(true);
  });

  it("ignores another pointer ID", () => {
    const { points, controller } = startRotation();

    expect(controller.preview(2, points.end)).toBeNull();

    expect(controller.finish(2, points.end)).toBeNull();

    expect(controller.cancel(2)).toBe(false);

    expect(controller.isActive()).toBe(true);
  });

  it("previews group rotation without history changes", () => {
    const { document, points, controller } = startRotation();

    const store = createSketchDocumentStore(document);

    const preview = controller.preview(1, points.end);

    expect(preview).not.toBeNull();
    expect(preview).not.toBe(document);

    expect(preview!.items[0].transform).not.toEqual(
      document.items[0].transform,
    );

    expect(preview!.items[1].transform).not.toEqual(
      document.items[1].transform,
    );

    expect(preview!.items[2]).toBe(document.items[2]);

    expect(store.getState().getDocument()).toBe(document);

    expect(store.getState().history.past).toHaveLength(0);
  });

  it("calculates repeated previews from original state", () => {
    const { document, points, controller } = startRotation();

    const first = controller.preview(1, points.end);

    const second = controller.preview(1, points.end);

    expect(first).toEqual(second);

    expect(controller.preview(1, points.start)).toBe(document);
  });

  it("commits rotation once with one Undo step", () => {
    const { document, points, controller } = startRotation();

    const store = createSketchDocumentStore(document);

    controller.preview(1, points.end);

    const change = controller.finish(1, points.end);

    expect(change).not.toBeNull();
    expect(controller.isActive()).toBe(false);

    store.getState().applyChange(change!);

    expect(store.getState().history.past).toHaveLength(1);

    const rotated = store.getState().getDocument();

    // Finishing again must not commit.
    expect(controller.finish(1, points.end)).toBeNull();

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(document);

    store.getState().redo();

    expect(store.getState().getDocument()).toEqual(rotated);
  });

  it("does not create a change without rotation", () => {
    const { points, controller } = startRotation();

    expect(controller.finish(1, points.start)).toBeNull();

    expect(controller.isActive()).toBe(false);
  });

  it("cancels rotation without committing", () => {
    const { document, points, controller } = startRotation();

    const store = createSketchDocumentStore(document);

    controller.preview(1, points.end);

    expect(controller.cancel(1)).toBe(true);

    expect(controller.isActive()).toBe(false);

    expect(controller.finish(1, points.end)).toBeNull();

    expect(store.getState().getDocument()).toBe(document);

    expect(store.getState().history.past).toHaveLength(0);
  });
});

it("rotates objects completely outside the page", () => {
  const document = { ...createDocument(), page: { width: 1, height: 1 } };
  const points = getRotationPoints(document);
  const controller = createRotationPointerController();
  expect(controller.start(document, selectedIds, points.start, 1)).toBe(true);
  expect(controller.finish(1, points.end)?.update).toBeTruthy();
});
