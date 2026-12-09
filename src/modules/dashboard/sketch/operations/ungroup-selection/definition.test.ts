import { describe, expect, it } from "vitest";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "../../domain/documents";
import { rectangleDefinition } from "../../items/rectangle/definition";
import { createSketchDocumentStore } from "../../store/Document.store";
import { groupSelectionOperation } from "../group-selection/definition";
import { ungroupSelectionOperation } from "./definition";

function groupedDocument() {
  const document: SketchDocument = {
    id: "groups",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Groups",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: ["a", "b", "c", "outside"].map((id, i) =>
      rectangleDefinition.create({ id, center: { x: i * 120, y: 100 } }),
    ),
  };
  const store = createSketchDocumentStore(document);
  store
    .getState()
    .applyChange(
      groupSelectionOperation.buildChange(
        { document, selectedIds: ["a", "b"] },
        { groupId: "inner" },
      )!,
    );
  store
    .getState()
    .applyChange(
      groupSelectionOperation.buildChange(
        {
          document: store.getState().getDocument(),
          selectedIds: ["inner", "c"],
        },
        { groupId: "outer" },
      )!,
    );
  return store;
}

describe("nested group operations", () => {
  it.each([false, true])(
    "ungroups one level or all descendants (all: %s), with undo/redo",
    (all) => {
      const store = groupedDocument();
      const before = store.getState().getDocument();
      const change = ungroupSelectionOperation.buildChange(
        { document: before, selectedIds: ["outer"] },
        { all },
      )!;
      store.getState().applyChange(change);
      const after = store.getState().getDocument();
      expect(after.items.find((item) => item.id === "outer")).toBeUndefined();
      expect(after.items.find((item) => item.id === "inner")?.type).toBe(
        all ? undefined : "group",
      );
      expect(after.items.find((item) => item.id === "a")?.parentId).toBe(
        all ? null : "inner",
      );
      expect(after.items.find((item) => item.id === "c")?.parentId).toBeNull();
      for (const item of after.items.filter((item) => item.type !== "group")) {
        expect({ ...item, parentId: null }).toEqual({
          ...before.items.find((original) => original.id === item.id),
          parentId: null,
        });
      }
      expect(
        after.items
          .filter((item) => item.type !== "group")
          .map((item) => item.id),
      ).toEqual(
        before.items
          .filter((item) => item.type !== "group")
          .map((item) => item.id),
      );
      store.getState().undo();
      expect(store.getState().getDocument()).toEqual(before);
      store.getState().redo();
      expect(store.getState().getDocument()).toEqual(after);
    },
  );
});
