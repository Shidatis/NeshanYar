import { describe, expect, it } from "vitest";

import { createSketchDocumentStore } from "./Document.store";
import { SKETCH_SCHEMA_VERSION, SketchDocument } from "../domain/documents";

function createTestDocument(): SketchDocument {
  return {
    id: "test-document",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Test",
    page: {
      width: 800,
      height: 600,
    },
    displayUnit: "mm",
    items: [],
    customFonts: [],
  };
}

describe("Sketch Document Store", () => {
  it("should initialize document correctly", () => {
    const store = createSketchDocumentStore(createTestDocument());

    expect(store.getState().getDocument().id).toBe("test-document");

    expect(store.getState().getDocument().items).toHaveLength(0);
  });

  it("should update document name", () => {
    const store = createSketchDocumentStore(createTestDocument());

    store.getState().applyChange({
      document: {
        name: "Updated Document",
      },
    });

    expect(store.getState().getDocument().name).toBe("Updated Document");

    expect(store.getState().canUndo()).toBe(true);
  });

  it("should undo and redo changes", () => {
    const store = createSketchDocumentStore(createTestDocument());

    store.getState().applyChange({
      document: {
        name: "Updated Document",
      },
    });

    store.getState().undo();

    expect(store.getState().getDocument().name).toBe("Test");

    store.getState().redo();

    expect(store.getState().getDocument().name).toBe("Updated Document");
  });
});
