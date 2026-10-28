


import { describe, expect, it } from "vitest";

import { applyDocumentChange } from "./applyDocumentChange";
import { SKETCH_SCHEMA_VERSION } from "./document";

import type { SketchDocument } from "./document";
import type { ItemOf } from "./items";

function createRectangle(
  id: string
): ItemOf<"rectangle"> {
  return {
    id,
    type: "rectangle",
    visible: true,
    transform: {
      a: 1, b: 0, c: 0,
      d: 1, e: 0, f: 0,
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
    id: "doc-1",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Test",
    page: {
      width: 800,
      height: 600,
    },
    displayUnit: "px",
    items: [
      createRectangle("A"),
      createRectangle("B"),
      createRectangle("C"),
    ],
    customFonts: [],
  };
}

describe("applyDocumentChange", () => {
  it("adds an item", () => {
    const doc = createDocument();

    const result = applyDocumentChange(doc, {
      add: [{ item: createRectangle("D") }],
    });

    expect(result.items.map((x) => x.id))
      .toEqual(["A", "B", "C", "D"]);
  });

  it("removes multiple items atomically", () => {
    const doc = createDocument();

    const result = applyDocumentChange(doc, {
      remove: ["A", "B"],
    });

    expect(result.items.map((x) => x.id))
      .toEqual(["C"]);
  });

  it("updates multiple selected items", () => {
    const doc = createDocument();

    const updates = doc.items
      .filter((item) => ["A", "B"].includes(item.id))
      .map((item) => ({
        ...item,
        transform: {
          ...item.transform,
          e: 100,
          f: 50,
        },
      }));

    const result = applyDocumentChange(doc, {
      update: updates,
    });

    expect(result.items[0].transform.e).toBe(100);
    expect(result.items[1].transform.e).toBe(100);
    expect(result.items[2].transform.e).toBe(0);
  });

  it("reorders layers", () => {
    const doc = createDocument();

    const result = applyDocumentChange(doc, {
      reorder: ["C", "A", "B"],
    });

    expect(result.items.map((x) => x.id))
      .toEqual(["C", "A", "B"]);
  });

  it("supports a weld-like transaction", () => {
    const doc = createDocument();

    const result = applyDocumentChange(doc, {
      remove: ["A", "B"],
      add: [{
        item: createRectangle("WELDED"),
        index: 0,
      }],
    });

    expect(result.items.map((x) => x.id))
      .toEqual(["WELDED", "C"]);
  });

  it("does not mutate the original document", () => {
    const doc = createDocument();

    applyDocumentChange(doc, {
      remove: ["A"],
    });

    expect(doc.items.map((x) => x.id))
      .toEqual(["A", "B", "C"]);
  });

  it("rejects duplicate IDs", () => {
    const doc = createDocument();

    expect(() =>
      applyDocumentChange(doc, {
        add: [{ item: createRectangle("A") }],
      })
    ).toThrow();
  });

  it("rejects incomplete reorder", () => {
    const doc = createDocument();

    expect(() =>
      applyDocumentChange(doc, {
        reorder: ["A", "B"],
      })
    ).toThrow();
  });

  it("rejects invalid changes without partial commits", () => {
    const doc = createDocument();

    expect(() =>
      applyDocumentChange(doc, {
        remove: ["A"],
        add: [{
          item: createRectangle("D"),
          index: 999,
        }],
      })
    ).toThrow();

    expect(doc.items.map((x) => x.id))
      .toEqual(["A", "B", "C"]);
  });

  it("rejects invalid page dimensions", () => {
    const doc = createDocument();

    expect(() =>
      applyDocumentChange(doc, {
        page: { width: -100 },
      })
    ).toThrow();

    expect(doc.page.width).toBe(800);
  });
});
