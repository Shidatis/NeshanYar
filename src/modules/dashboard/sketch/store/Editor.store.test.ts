import { describe, expect, it } from "vitest";

import { createSketchEditorStore } from "./Editor.store";

describe("Sketch Editor Store", () => {
  it("initializes editor state", () => {
    const store = createSketchEditorStore();

    expect(store.getState().selectedIds).toEqual([]);

    expect(store.getState().activeToolId).toBe("select");
  });

  it("replaces selection", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A", "B"]);

    store.getState().selectItems(["C"]);

    expect(store.getState().selectedIds).toEqual(["C"]);
  });

  it("adds items to selection", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A"]);

    store.getState().selectItems(["B", "C"], "add");

    expect(store.getState().selectedIds).toEqual(["A", "B", "C"]);
  });

  it("toggles selected items", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A", "B"]);

    store.getState().selectItems(["B", "C"], "toggle");

    expect(store.getState().selectedIds).toEqual(["A", "C"]);
  });

  it("removes duplicate IDs", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A", "A", "B", "B"]);

    expect(store.getState().selectedIds).toEqual(["A", "B"]);
  });

  it("clears selection", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A", "B"]);

    store.getState().clearSelection();

    expect(store.getState().selectedIds).toEqual([]);
  });

  it("changes active tool", () => {
    const store = createSketchEditorStore();

    store.getState().setActiveTool("rectangle");

    expect(store.getState().activeToolId).toBe("rectangle");
  });

  it("rejects empty tool ID", () => {
    const store = createSketchEditorStore();

    expect(() => store.getState().setActiveTool("")).toThrow();
  });

  it("reconciles deleted item IDs", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A", "B", "C"]);

    store.getState().reconcileSelection(["A", "C"]);

    expect(store.getState().selectedIds).toEqual(["A", "C"]);
  });

  it("keeps editor instances independent", () => {
    const first = createSketchEditorStore();
    const second = createSketchEditorStore();

    first.getState().selectItems(["A"]);

    expect(first.getState().selectedIds).toEqual(["A"]);

    expect(second.getState().selectedIds).toEqual([]);
  });
  it("notifies subscribers when the active tool changes", () => {
    const store = createSketchEditorStore();
    const changes: string[] = [];

    const unsubscribe = store.subscribe((state) => {
      changes.push(state.activeToolId);
    });

    store.getState().setActiveTool("rectangle");
    store.getState().setActiveTool("pentagon");
    store.getState().setActiveTool("select");

    expect(changes).toEqual(["rectangle", "pentagon", "select"]);

    unsubscribe();
  });
  it("uses the last selected item by default", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A"]);
    store.getState().selectItems(["B"], "toggle");

    expect(store.getState().selectionStyleOwnerId).toBe("B");
  });

  it("supports first-item style ownership", () => {
    const store = createSketchEditorStore();

    store
      .getState()
      .selectItems(["A", "B", "C"], "replace", { styleOwner: "first" });

    expect(store.getState().selectionStyleOwnerId).toBe("A");
  });

  it("preserves the owner during additive marquee", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A"]);

    store
      .getState()
      .selectItems(["B", "C"], "add", { preserveStyleOwner: true });

    expect(store.getState().selectionStyleOwnerId).toBe("A");
  });

  it("supports an explicit style owner", () => {
    const store = createSketchEditorStore();

    store
      .getState()
      .selectItems(["A", "B", "C"], "replace", { styleOwnerId: "B" });

    expect(store.getState().selectionStyleOwnerId).toBe("B");
  });

  it("replaces an owner removed from selection", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A", "B"]);

    store.getState().selectItems(["B"], "toggle");

    expect(store.getState().selectionStyleOwnerId).toBe("A");
  });

  it("reconciles a deleted style owner", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A", "B"]);

    store.getState().reconcileSelection(["A"]);

    expect(store.getState().selectionStyleOwnerId).toBe("A");
  });

  it("clears style ownership with selection", () => {
    const store = createSketchEditorStore();

    store.getState().selectItems(["A"]);

    store.getState().clearSelection();

    expect(store.getState().selectionStyleOwnerId).toBeNull();
  });
});
