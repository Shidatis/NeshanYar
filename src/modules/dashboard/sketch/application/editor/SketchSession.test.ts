import { describe, expect, it } from "vitest";

import { createSketchSession } from "./SketchSession";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  type ItemOf,
} from "@/modules/dashboard/sketch/domain/documents";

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
    size: {
      width: 100,
      height: 50,
    },
    fill: "#0C9E9E",
    stroke: null,
  };
}

function createTestDocument(): SketchDocument {
  return {
    id: "test-doc",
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

describe("Sketch Session", () => {
  it("creates independent stores", () => {
    const session = createSketchSession(createTestDocument());

    expect(session.documentStore.getState().getDocument().items).toHaveLength(
      3,
    );

    expect(session.editorStore.getState().selectedIds).toEqual([]);

    session.dispose();
  });

  it("reconciles selection after deletion", () => {
    const session = createSketchSession(createTestDocument());

    session.editorStore.getState().selectItems(["A", "B"]);

    session.documentStore.getState().applyChange({
      remove: ["B"],
    });

    expect(session.editorStore.getState().selectedIds).toEqual(["A"]);

    session.dispose();
  });

  it("preserves selection after reorder", () => {
    const session = createSketchSession(createTestDocument());

    session.editorStore.getState().selectItems(["A", "C"]);

    session.documentStore.getState().applyChange({
      reorder: ["C", "B", "A"],
    });

    expect(session.editorStore.getState().selectedIds).toEqual(["A", "C"]);

    session.dispose();
  });

  it("reconciles selection after undo", () => {
    const session = createSketchSession(createTestDocument());

    session.documentStore.getState().applyChange({
      add: [{ item: rectangle("D") }],
    });

    session.editorStore.getState().selectItems(["D"]);

    session.documentStore.getState().undo();

    expect(session.editorStore.getState().selectedIds).toEqual([]);

    session.dispose();
  });

  it("does not restore selection on redo", () => {
    const session = createSketchSession(createTestDocument());

    session.documentStore.getState().applyChange({
      add: [{ item: rectangle("D") }],
    });

    session.editorStore.getState().selectItems(["D"]);

    session.documentStore.getState().undo();
    session.documentStore.getState().redo();

    expect(session.editorStore.getState().selectedIds).toEqual([]);

    session.dispose();
  });

  it("does not record selection in history", () => {
    const session = createSketchSession(createTestDocument());

    session.editorStore.getState().selectItems(["A", "B"]);

    expect(session.documentStore.getState().canUndo()).toBe(false);

    session.dispose();
  });

  it("keeps sessions independent", () => {
    const first = createSketchSession(createTestDocument());

    const second = createSketchSession(createTestDocument());

    first.editorStore.getState().selectItems(["A"]);

    first.documentStore.getState().applyChange({
      remove: ["A"],
    });

    expect(first.editorStore.getState().selectedIds).toEqual([]);

    expect(second.documentStore.getState().getDocument().items).toHaveLength(3);

    first.dispose();
    second.dispose();
  });

  it("stops synchronization after dispose", () => {
    const session = createSketchSession(createTestDocument());

    session.editorStore.getState().selectItems(["A"]);

    session.dispose();

    session.documentStore.getState().applyChange({
      remove: ["A"],
    });

    expect(session.editorStore.getState().selectedIds).toEqual(["A"]);
  });

  it("preserves group rotation across resize and undo/redo", () => {
    const session = createSketchSession(createTestDocument());

    const ids = ["A", "B"];

    session.editorStore.getState().selectItems(ids);

    const initial = session.documentStore.getState().getDocument();

    expect(session.rotationState.getAngle(initial, ids)).toBe(0);

    // Simulate a committed rotation change.
    const rotatedItems = initial.items
      .filter((item) => ids.includes(item.id))
      .map((item) => ({
        ...item,
        transform: {
          ...item.transform,
          b: Math.sin(Math.PI / 6),
          a: Math.cos(Math.PI / 6),
          c: -Math.sin(Math.PI / 6),
          d: Math.cos(Math.PI / 6),
        },
      }));

    session.documentStore.getState().applyChange({
      update: rotatedItems,
    });

    const rotated = session.documentStore.getState().getDocument();

    session.rotationState.recordRotation(initial, rotated, ids, 30);

    expect(session.rotationState.getAngle(rotated, ids)).toBe(30);

    // A non-rotation change must preserve the angle.
    session.documentStore.getState().applyChange({
      document: { name: "After resize" },
    });

    const next = session.documentStore.getState().getDocument();

    expect(session.rotationState.getAngle(next, ids)).toBe(30);

    session.documentStore.getState().undo();

    expect(
      session.rotationState.getAngle(
        session.documentStore.getState().getDocument(),
        ids,
      ),
    ).toBe(30);

    session.documentStore.getState().undo();

    expect(
      session.rotationState.getAngle(
        session.documentStore.getState().getDocument(),
        ids,
      ),
    ).toBe(0);

    session.documentStore.getState().redo();

    expect(
      session.rotationState.getAngle(
        session.documentStore.getState().getDocument(),
        ids,
      ),
    ).toBe(30);

    session.dispose();
  });
});
