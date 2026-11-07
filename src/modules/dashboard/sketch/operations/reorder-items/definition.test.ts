import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

import { reorderItemsOperation } from "./definition";

function createDocument(): SketchDocument {
  return {
    id: "reorder-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Reorder",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: ["A", "B", "C", "D"].map((id, index) => ({
      ...rectangleDefinition.create({ id, center: { x: 100 * index, y: 50 } }),
      visible: id !== "C",
    })),
  };
}

const ctx = (document: SketchDocument) => ({ document, selectedIds: ["B"] });

describe("reorder-items operation", () => {
  it("is registered", () => {
    expect(createSketchOperationRegistry().has("reorder-items")).toBe(true);
  });

  it("outputs only { reorder } for a valid full permutation", () => {
    const document = createDocument();
    const change = reorderItemsOperation.buildChange(ctx(document), {
      ids: ["B", "C", "D", "A"],
    });

    expect(change).toEqual({ reorder: ["B", "C", "D", "A"] });
  });

  it("returns null for the identical order", () => {
    const document = createDocument();
    expect(
      reorderItemsOperation.buildChange(ctx(document), {
        ids: ["A", "B", "C", "D"],
      }),
    ).toBeNull();
  });

  it("6. rejects malformed, duplicate, missing and foreign ids", () => {
    const document = createDocument();
    const invalid: unknown[] = [
      undefined,
      null,
      {},
      { ids: "A,B,C,D" },
      { ids: ["A", "B", "C"] },
      { ids: ["A", "B", "C", "D", "E"] },
      { ids: ["A", "A", "C", "D"] },
      { ids: ["A", "B", "C", "X"] },
      { ids: ["A", "B", "C", 4] },
    ];

    for (const payload of invalid) {
      expect(reorderItemsOperation.canExecute(ctx(document), payload)).toBe(
        false,
      );
      expect(reorderItemsOperation.buildChange(ctx(document), payload)).toBe(
        null,
      );
    }
  });

  it("7. preserves every item field (geometry, appearance, hidden state)", () => {
    const document = createDocument();
    const change = reorderItemsOperation.buildChange(ctx(document), {
      ids: ["D", "C", "B", "A"],
    })!;
    const next = applyDocumentChange(document, change);

    for (const item of document.items) {
      expect(next.items.find((other) => other.id === item.id)).toBe(item);
    }
    expect(next.items.map((item) => item.id)).toEqual(["D", "C", "B", "A"]);
  });
});
