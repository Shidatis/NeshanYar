import { describe, expect, it } from "vitest";

import { createOperationRegistry } from "@/modules/dashboard/sketch/registry/createOperationRegistry";

import { deleteSelectionOperation } from "@/modules/dashboard/sketch/operations/delete-selection";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

function rectangle(id: string): SketchItem {
  return {
    id,
    type: "rectangle",
    visible: true,
    transform: {
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      e: 0,
      f: 0,
    },
    size: {
      width: 100,
      height: 50,
    },
    fill: "#0C9E9E",
    stroke: null,
  };
}

function createDocument(): SketchDocument {
  return {
    id: "test-document",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Test",
    page: {
      width: 800,
      height: 600,
    },
    displayUnit: "mm",
    items: [rectangle("A"), rectangle("B"), rectangle("C")],
    customFonts: [],
  };
}

describe("Sketch Operation Registry", () => {
  const registry = createOperationRegistry([deleteSelectionOperation]);

  it("registers operations", () => {
    expect(registry.has("delete-selection")).toBe(true);
  });

  it("returns operation definitions", () => {
    expect(registry.get("delete-selection")).toBe(deleteSelectionOperation);
  });

  it("rejects duplicate operations", () => {
    expect(() =>
      createOperationRegistry([
        deleteSelectionOperation,
        deleteSelectionOperation,
      ]),
    ).toThrow("Duplicate operation");
  });

  it("rejects invalid IDs", () => {
    expect(() =>
      createOperationRegistry([
        {
          ...deleteSelectionOperation,
          id: "",
        },
      ]),
    ).toThrow("Invalid operation ID");
  });

  it("builds a multi-selection delete change", () => {
    const document = createDocument();

    const change = registry.buildChange("delete-selection", {
      document,
      selectedIds: ["A", "C"],
    });

    expect(change).toEqual({
      remove: ["A", "C"],
    });

    // محاسبه Change نباید سند را تغییر بدهد.
    expect(document.items).toHaveLength(3);
  });

  it("ignores nonexistent selected IDs", () => {
    const change = registry.buildChange("delete-selection", {
      document: createDocument(),
      selectedIds: ["A", "missing"],
    });

    expect(change).toEqual({
      remove: ["A"],
    });
  });

  it("returns null when nothing can be deleted", () => {
    const change = registry.buildChange("delete-selection", {
      document: createDocument(),
      selectedIds: [],
    });

    expect(change).toBeNull();
  });

  it("rejects unknown operations", () => {
    expect(() =>
      registry.buildChange("unknown", {
        document: createDocument(),
        selectedIds: ["A"],
      }),
    ).toThrow("Unknown operation");
  });

  it("produces a change compatible with the document", () => {
    const document = createDocument();

    const change = registry.buildChange("delete-selection", {
      document,
      selectedIds: ["A", "B"],
    });

    expect(change).not.toBeNull();

    const nextDocument = applyDocumentChange(document, change!);

    expect(nextDocument.items.map((item) => item.id)).toEqual(["C"]);

    expect(document.items).toHaveLength(3);
  });
});
