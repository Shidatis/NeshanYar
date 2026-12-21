import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { setItemVisibilityOperation } from "./definition";

function createDocument(): SketchDocument {
  const a = rectangleDefinition.create({ id: "A", center: { x: 100, y: 100 } });
  const b = rectangleDefinition.create({ id: "B", center: { x: 300, y: 100 } });

  return {
    id: "visibility-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Visibility",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      { ...a, name: "Alpha", rotationDegrees: 30 },
      { ...b, visible: false },
    ],
  };
}

const context = (document: SketchDocument) => ({ document, selectedIds: [] });

describe("set-item-visibility operation", () => {
  it("is registered in the sketch operation registry", () => {
    expect(createSketchOperationRegistry().has("set-item-visibility")).toBe(
      true,
    );
  });

  it("1. hides a visible item", () => {
    const document = createDocument();
    const change = setItemVisibilityOperation.buildChange(context(document), {
      id: "A",
      visible: false,
    });

    expect(change).toEqual({
      update: [{ ...document.items[0], visible: false }],
    });
  });

  it("2. shows a hidden item", () => {
    const document = createDocument();
    const change = setItemVisibilityOperation.buildChange(context(document), {
      id: "B",
      visible: true,
    });

    expect(change?.update?.[0].visible).toBe(true);
  });

  it("3. changes only `visible`", () => {
    const document = createDocument();
    const change = setItemVisibilityOperation.buildChange(context(document), {
      id: "A",
      visible: false,
    })!;

    const { visible: before, ...restBefore } = document.items[0];
    const { visible: after, ...restAfter } = change.update![0];

    expect(before).toBe(true);
    expect(after).toBe(false);
    expect(restAfter).toEqual(restBefore);
    expect(Object.keys(change)).toEqual(["update"]);
  });

  it("4. rejects invalid payloads and unknown ids", () => {
    const document = createDocument();
    const invalid: unknown[] = [
      undefined,
      null,
      "A",
      {},
      { id: "", visible: false },
      { id: "   ", visible: false },
      { id: 1, visible: false },
      { id: "A" },
      { id: "A", visible: "false" },
      { id: "A", visible: 0 },
      { id: "missing", visible: false },
    ];

    for (const payload of invalid) {
      expect(
        setItemVisibilityOperation.canExecute(context(document), payload),
      ).toBe(false);
      expect(
        setItemVisibilityOperation.buildChange(context(document), payload),
      ).toBeNull();
    }
  });

  it("5. no-op (same state) returns null and creates no history", () => {
    const store = createSketchDocumentStore(createDocument());
    const document = store.getState().getDocument();

    expect(
      setItemVisibilityOperation.buildChange(context(document), {
        id: "A",
        visible: true,
      }),
    ).toBeNull();
    expect(
      setItemVisibilityOperation.buildChange(context(document), {
        id: "B",
        visible: false,
      }),
    ).toBeNull();
    expect(store.getState().history.past).toHaveLength(0);
  });

  it("6/7. one history entry per real change; undo/redo restore visible", () => {
    const store = createSketchDocumentStore(createDocument());
    const registry = createSketchOperationRegistry();

    const change = registry.buildChange(
      "set-item-visibility",
      context(store.getState().getDocument()),
      { id: "A", visible: false },
    )!;
    store.getState().applyChange(change);

    expect(store.getState().history.past).toHaveLength(1);
    expect(store.getState().getDocument().items[0].visible).toBe(false);

    store.getState().undo();
    expect(store.getState().getDocument().items[0].visible).toBe(true);

    store.getState().redo();
    expect(store.getState().getDocument().items[0].visible).toBe(false);
    expect(store.getState().history.past).toHaveLength(1);
  });
});
