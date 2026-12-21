import { describe, expect, it } from "vitest";

import {
  createDocumentHistory,
  commitDocumentChange,
  undoDocument,
  redoDocument,
  canUndo,
  canRedo,
} from "./documentHistory";
import {
  ItemOf,
  SKETCH_SCHEMA_VERSION,
  SketchDocument,
} from "../../domain/documents";

function rectangle(id: string): ItemOf<"rectangle"> {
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
    size: { width: 100, height: 50 },
    fill: "#0C9E9E",
    stroke: null,
  };
}

function createTestDocument(): SketchDocument {
  return {
    id: "doc-1",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Test",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    items: [rectangle("A")],
    customFonts: [],
  };
}

describe("Document History", () => {
  it("starts with empty history", () => {
    const history = createDocumentHistory(createTestDocument());

    expect(canUndo(history)).toBe(false);
    expect(canRedo(history)).toBe(false);
  });

  it("registers changes", () => {
    let history = createDocumentHistory(createTestDocument());

    history = commitDocumentChange(history, {
      add: [{ item: rectangle("B") }],
    });

    expect(history.present.items).toHaveLength(2);
    expect(canUndo(history)).toBe(true);
  });

  it("supports undo", () => {
    let history = createDocumentHistory(createTestDocument());

    history = commitDocumentChange(history, {
      add: [{ item: rectangle("B") }],
    });

    history = undoDocument(history);

    expect(history.present.items.map((x) => x.id)).toEqual(["A"]);

    expect(canRedo(history)).toBe(true);
  });

  it("supports redo", () => {
    let history = createDocumentHistory(createTestDocument());

    history = commitDocumentChange(history, {
      add: [{ item: rectangle("B") }],
    });

    history = undoDocument(history);
    history = redoDocument(history);

    expect(history.present.items.map((x) => x.id)).toEqual(["A", "B"]);
  });

  it("clears redo after a new change", () => {
    let history = createDocumentHistory(createTestDocument());

    history = commitDocumentChange(history, {
      add: [{ item: rectangle("B") }],
    });

    history = undoDocument(history);

    history = commitDocumentChange(history, {
      add: [{ item: rectangle("C") }],
    });

    expect(canRedo(history)).toBe(false);
    expect(history.present.items.map((x) => x.id)).toEqual(["A", "C"]);
  });

  it("does not mutate previous history", () => {
    const original = createDocumentHistory(createTestDocument());

    const next = commitDocumentChange(original, {
      add: [{ item: rectangle("B") }],
    });

    expect(original.present.items).toHaveLength(1);
    expect(original.past).toHaveLength(0);
    expect(next.present.items).toHaveLength(2);
  });

  it("preserves history when a change fails", () => {
    const history = createDocumentHistory(createTestDocument());

    expect(() =>
      commitDocumentChange(history, {
        remove: ["UNKNOWN"],
      }),
    ).toThrow();

    expect(history.past).toHaveLength(0);
    expect(history.present.items).toHaveLength(1);
  });

  it("respects the history limit", () => {
    let history = createDocumentHistory(createTestDocument(), 2);

    for (const id of ["B", "C", "D"]) {
      history = commitDocumentChange(history, {
        add: [{ item: rectangle(id) }],
      });
    }

    expect(history.past).toHaveLength(2);

    history = undoDocument(history);
    history = undoDocument(history);

    expect(history.present.items.map((x) => x.id)).toEqual(["A", "B"]);

    expect(canUndo(history)).toBe(false);
  });

  it("ignores empty changes", () => {
    const history = createDocumentHistory(createTestDocument());

    const result = commitDocumentChange(history, {});

    expect(result).toBe(history);
    expect(canUndo(result)).toBe(false);
  });

  it("treats a multi-item change as one step", () => {
    let history = createDocumentHistory(createTestDocument());

    history = commitDocumentChange(history, {
      add: [{ item: rectangle("B") }, { item: rectangle("C") }],
    });

    expect(history.past).toHaveLength(1);

    history = undoDocument(history);

    expect(history.present.items.map((x) => x.id)).toEqual(["A"]);
  });
});
