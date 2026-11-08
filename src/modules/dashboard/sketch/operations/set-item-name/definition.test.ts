import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { setItemNameOperation } from "./definition";

function createDocument(): SketchDocument {
  const a = rectangleDefinition.create({ id: "A", center: { x: 100, y: 100 } });
  const b = rectangleDefinition.create({ id: "B", center: { x: 300, y: 100 } });

  return {
    id: "name-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Names",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      { ...a, name: "Alpha", rotationDegrees: 30, visible: false },
      { ...b, name: undefined },
    ],
  };
}

const ctx = (document: SketchDocument) => ({ document, selectedIds: ["B"] });

describe("set-item-name operation", () => {
  it("is registered", () => {
    expect(createSketchOperationRegistry().has("set-item-name")).toBe(true);
  });

  it("renames an existing item with update only", () => {
    const document = createDocument();
    const change = setItemNameOperation.buildChange(ctx(document), {
      id: "A",
      name: "Renamed",
    });

    expect(change).toEqual({
      update: [{ ...document.items[0], name: "Renamed" }],
    });
  });

  it("allows an empty name", () => {
    const document = createDocument();
    const change = setItemNameOperation.buildChange(ctx(document), {
      id: "A",
      name: "",
    });

    expect(change?.update?.[0].name).toBe("");
  });

  it("rejects invalid payloads and unknown ids", () => {
    const document = createDocument();
    const invalid: unknown[] = [
      undefined,
      null,
      "A",
      {},
      { id: "", name: "x" },
      { id: " ", name: "x" },
      { id: 1, name: "x" },
      { id: "A" },
      { id: "A", name: 5 },
      { id: "A", name: null },
      { id: "missing", name: "x" },
    ];

    for (const payload of invalid) {
      expect(setItemNameOperation.canExecute(ctx(document), payload)).toBe(
        false,
      );
      expect(setItemNameOperation.buildChange(ctx(document), payload)).toBe(
        null,
      );
    }
  });

  it("returns null for the same name (no-op)", () => {
    const document = createDocument();
    expect(
      setItemNameOperation.buildChange(ctx(document), {
        id: "A",
        name: "Alpha",
      }),
    ).toBeNull();
    // Unnamed item and "" are both "no name".
    expect(
      setItemNameOperation.buildChange(ctx(document), { id: "B", name: "" }),
    ).toBeNull();
  });

  it("preserves every other field", () => {
    const document = createDocument();
    const change = setItemNameOperation.buildChange(ctx(document), {
      id: "A",
      name: "Renamed",
    })!;
    const { name: before, ...restBefore } = document.items[0];
    const { name: after, ...restAfter } = change.update![0];

    expect(before).toBe("Alpha");
    expect(after).toBe("Renamed");
    expect(restAfter).toEqual(restBefore);
    expect(Object.keys(change)).toEqual(["update"]);
  });

  it("creates one history entry; undo/redo restore the name", () => {
    const store = createSketchDocumentStore(createDocument());
    const change = createSketchOperationRegistry().buildChange(
      "set-item-name",
      ctx(store.getState().getDocument()),
      { id: "A", name: "Renamed" },
    )!;

    store.getState().applyChange(change);
    expect(store.getState().history.past).toHaveLength(1);
    expect(store.getState().getDocument().items[0].name).toBe("Renamed");

    store.getState().undo();
    expect(store.getState().getDocument().items[0].name).toBe("Alpha");
    store.getState().redo();
    expect(store.getState().getDocument().items[0].name).toBe("Renamed");
  });
});
