import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { duplicateSelectionOperation } from "./definition";

function createDocument(): SketchDocument {
  return {
    id: "duplicate-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Duplicate Test",
    page: { width: 1000, height: 800 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "a",
        center: { x: 100, y: 100 },
      }),
      rectangleDefinition.create({
        id: "b",
        center: { x: 300, y: 100 },
      }),
      rectangleDefinition.create({
        id: "c",
        center: { x: 500, y: 100 },
      }),
    ],
  };
}

describe("duplicateSelectionOperation", () => {
  it("duplicates a single selected item", () => {
    const document = createDocument();

    const change = duplicateSelectionOperation.buildChange(
      { document, selectedIds: ["a"] },
      { ids: ["a-copy"], dx: 20, dy: 30 },
    );

    expect(change?.add).toHaveLength(1);
    expect(change?.add?.[0].item.id).toBe("a-copy");
  });

  it("duplicates multiple selected items", () => {
    const document = createDocument();

    const change = duplicateSelectionOperation.buildChange(
      { document, selectedIds: ["b", "a"] },
      { ids: ["a-copy", "b-copy"], dx: 10, dy: 10 },
    );

    expect(change?.add?.map((entry) => entry.item.id)).toEqual([
      "a-copy",
      "b-copy",
    ]);
  });

  it("preserves geometry and offsets the transform", () => {
    const document = createDocument();
    const original = document.items[0];

    const change = duplicateSelectionOperation.buildChange(
      { document, selectedIds: ["a"] },
      { ids: ["a-copy"], dx: 25, dy: -15 },
    );

    const copy = change?.add?.[0].item;

    expect(copy?.transform.e).toBe(original.transform.e + 25);
    expect(copy?.transform.f).toBe(original.transform.f - 15);
    expect(copy?.type).toBe(original.type);
  });

  it("does not mutate original items", () => {
    const document = createDocument();
    const before = structuredClone(document.items);

    duplicateSelectionOperation.buildChange(
      { document, selectedIds: ["a"] },
      { ids: ["a-copy"], dx: 20, dy: 20 },
    );

    expect(document.items).toEqual(before);
  });

  it("rejects duplicate identifiers", () => {
    const document = createDocument();

    const change = duplicateSelectionOperation.buildChange(
      { document, selectedIds: ["a"] },
      { ids: ["b"], dx: 10, dy: 10 },
    );

    expect(change).toBeNull();
  });

  it("rejects invalid payloads", () => {
    const document = createDocument();

    expect(
      duplicateSelectionOperation.buildChange(
        { document, selectedIds: ["a"] },
        { ids: ["copy"], dx: NaN, dy: 10 },
      ),
    ).toBeNull();
  });

  it("does not duplicate without selection", () => {
    const document = createDocument();

    expect(
      duplicateSelectionOperation.buildChange(
        { document, selectedIds: [] },
        { ids: [], dx: 10, dy: 10 },
      ),
    ).toBeNull();
  });
});
