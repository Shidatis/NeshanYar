import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

function createDocument(): SketchDocument {
  return {
    id: "move-operation-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Move Operation Test",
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

describe("Move Selection Operation", () => {
  const registry = createSketchOperationRegistry();

  it("is registered in Sketch operations", () => {
    expect(registry.has("move-selection")).toBe(true);
  });

  it("creates updates for selected items", () => {
    const document = createDocument();

    const change = registry.buildChange(
      "move-selection",
      {
        document,
        selectedIds: ["rect-a", "rect-b"],
      },
      { dx: 50, dy: 30 },
    );

    expect(change?.update).toHaveLength(2);

    expect(change?.update?.map((item) => item.id)).toEqual([
      "rect-a",
      "rect-b",
    ]);
  });

  it("moves X and Y independently", () => {
    const document = createDocument();

    const change = registry.buildChange(
      "move-selection",
      {
        document,
        selectedIds: ["rect-a"],
      },
      { dx: 80, dy: -40 },
    );

    const moved = change?.update?.[0];

    expect(moved?.transform.e).toBe(document.items[0].transform.e + 80);

    expect(moved?.transform.f).toBe(document.items[0].transform.f - 40);
  });

  it("does not update unselected items", () => {
    const document = createDocument();

    const change = registry.buildChange(
      "move-selection",
      {
        document,
        selectedIds: ["rect-a"],
      },
      { dx: 30, dy: 20 },
    );

    expect(change?.update?.map((item) => item.id)).toEqual(["rect-a"]);
  });

  it("does not create a change without movement", () => {
    const document = createDocument();

    expect(
      registry.buildChange(
        "move-selection",
        {
          document,
          selectedIds: ["rect-a"],
        },
        { dx: 0, dy: 0 },
      ),
    ).toBeNull();
  });

  it("rejects invalid movement", () => {
    const document = createDocument();

    expect(
      registry.buildChange(
        "move-selection",
        {
          document,
          selectedIds: ["rect-a"],
        },
        { dx: NaN, dy: 20 },
      ),
    ).toBeNull();
  });

  it("does not move hidden items", () => {
    const document = createDocument();

    document.items[1] = {
      ...document.items[1],
      visible: false,
    };

    const change = registry.buildChange(
      "move-selection",
      {
        document,
        selectedIds: ["rect-a", "rect-b"],
      },
      { dx: 50, dy: 30 },
    );

    expect(change?.update?.map((item) => item.id)).toEqual(["rect-a"]);
  });

  it("commits group move as one undo step", () => {
    const original = createDocument();
    const store = createSketchDocumentStore(original);

    const change = registry.buildChange(
      "move-selection",
      {
        document: original,
        selectedIds: ["rect-a", "rect-b"],
      },
      { dx: 80, dy: 40 },
    );

    expect(change).not.toBeNull();

    store.getState().applyChange(change!);

    expect(store.getState().history.past).toHaveLength(1);

    const movedDocument = store.getState().getDocument();

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(original);

    store.getState().redo();

    expect(store.getState().getDocument()).toEqual(movedDocument);
  });

  it("does not mutate the original document", () => {
    const document = createDocument();
    const original = structuredClone(document);

    registry.buildChange(
      "move-selection",
      {
        document,
        selectedIds: ["rect-a", "rect-b"],
      },
      { dx: 60, dy: 25 },
    );

    expect(document).toEqual(original);
  });
});
