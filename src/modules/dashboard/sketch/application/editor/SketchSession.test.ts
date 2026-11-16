import { textDefinition } from "../../items/text/definition";
import { selectAtDocumentPoint } from "../../workspace/canvas/canvasSelection";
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

describe("E-41-P page and viewport", () => {
  it("centers at 100 percent, resizes predictably and leaves history and objects intact", () => {
    const initial = createTestDocument();
    const session = createSketchSession(initial);
    session.centerPage({ width: 1200, height: 900 });
    expect(session.viewportStore.getState()).toEqual({
      zoom: 1,
      offsetX: 200,
      offsetY: 150,
    });
    const snapshot = session.viewportStore.getState();
    session.centerPage({ width: 1200, height: 900 });
    expect(session.viewportStore.getState()).toBe(snapshot);
    session.centerPage({ width: 400, height: 300 });
    expect(session.viewportStore.getState()).toEqual({
      zoom: 1,
      offsetX: -200,
      offsetY: -150,
    });
    expect(session.documentStore.getState().history.past).toHaveLength(0);
    expect(session.documentStore.getState().getDocument()).toBe(initial);
  });
  it("records orientation once, preserves objects and supports undo/redo and recentering", () => {
    const initial = createTestDocument();
    const session = createSketchSession(initial);
    const store = session.documentStore;
    session.setPageOrientation("landscape");
    expect(store.getState().history.past).toHaveLength(0);
    session.setPageOrientation("portrait");
    session.setPageOrientation("portrait");
    expect(store.getState().history.past).toHaveLength(1);
    expect(store.getState().getDocument().page).toEqual({
      width: 600,
      height: 800,
    });
    expect(store.getState().getDocument().items).toEqual(initial.items);
    session.centerPage({ width: 1200, height: 900 });
    expect(session.viewportStore.getState()).toEqual({
      zoom: 1,
      offsetX: 300,
      offsetY: 50,
    });
    store.getState().undo();
    expect(store.getState().getDocument().page).toEqual(initial.page);
    store.getState().redo();
    expect(store.getState().getDocument().page).toEqual({
      width: 600,
      height: 800,
    });
  });
  it("does not record either orientation on a square", () => {
    const session = createSketchSession({
      ...createTestDocument(),
      page: { width: 600, height: 600 },
    });
    session.setPageOrientation("portrait");
    session.setPageOrientation("landscape");
    expect(session.documentStore.getState().history.past).toHaveLength(0);
  });
});

it("creates and edits text outside the page, and clears selection on empty outside space", () => {
  const session = createSketchSession(createTestDocument());
  const text = textDefinition.create({
    id: "outside-text",
    center: { x: -150, y: 100 },
  });
  session.documentStore.getState().applyChange({ add: [{ item: text }] });
  expect(session.textEdit.begin(text, text.id)).toBe(true);
  expect(session.textEdit.update({ ...text, text: "متن جدید" })).toBe(true);
  const edited = session.textEdit.end()!;
  session.documentStore.getState().applyChange({ update: [edited.draft] });
  const result = session.documentStore.getState().getDocument();
  expect(result.items.find((item) => item.id === text.id)?.transform.e).toBe(
    -150,
  );
  session.editorStore.getState().selectItems([text.id], "replace");
  selectAtDocumentPoint(
    result,
    { x: -10000, y: -10000 },
    session.editorStore.getState(),
  );
  expect(session.editorStore.getState().selectedIds).toEqual([]);
});

describe("E-41-B-1 viewport resize and center preservation", () => {
  const large = { width: 1200, height: 900 };
  const small = { width: 1000, height: 700 };

  it("T1 centers the page on the first valid measurement", () => {
    const session = createSketchSession(createTestDocument());
    session.updateCanvasSize(large);
    expect(session.viewportStore.getState()).toEqual({
      zoom: 0.88,
      offsetX: 248,
      offsetY: 186,
    });
  });

  it("T2 preserves the custom view after programmatic pan and resize", () => {
    const session = createSketchSession(createTestDocument());
    session.updateCanvasSize(large);
    session.viewportStore.pan(100, -40);
    session.updateCanvasSize(small);
    expect(session.viewportStore.getState()).toEqual({
      zoom: 0.88,
      offsetX: 248,
      offsetY: 46,
    });
  });

  it("T3 ignores repeated measurements without notifications", () => {
    const session = createSketchSession(createTestDocument());
    let notifications = 0;
    session.viewportStore.subscribe(() => {
      notifications++;
    });
    session.updateCanvasSize(large);
    const snapshot = session.viewportStore.getState();
    session.updateCanvasSize({ ...large });
    expect(session.viewportStore.getState()).toBe(snapshot);
    expect(notifications).toBe(1);
    session.updateCanvasSize(small);
    session.updateCanvasSize({ ...small });
    expect(notifications).toBe(2);
  });

  it("T4 preserves zoom and the document point at the viewport center", () => {
    const session = createSketchSession(createTestDocument());
    session.updateCanvasSize(large);
    session.viewportStore.zoomAt(2, { x: 173, y: 211 });
    const before = session.viewportStore.getState();
    const center = {
      x: (large.width / 2 - before.offsetX) / before.zoom,
      y: (large.height / 2 - before.offsetY) / before.zoom,
    };
    session.updateCanvasSize(small);
    const after = session.viewportStore.getState();
    expect(after.zoom).toBe(2);
    expect(before.zoom).toBe(2);
    expect((small.width / 2 - after.offsetX) / after.zoom).toBe(center.x);
    expect((small.height / 2 - after.offsetY) / after.zoom).toBe(center.y);
  });

  it("T5 preserves a centered page through orientation, undo and redo", () => {
    const session = createSketchSession(createTestDocument());
    session.updateCanvasSize(large);
    session.setPageOrientation("portrait");
    expect(session.documentStore.getState().getDocument().page).toEqual({
      width: 600,
      height: 800,
    });
    expect(session.viewportStore.getState()).toEqual({
      zoom: 0.88,
      offsetX: 336,
      offsetY: 98,
    });
    session.documentStore.getState().undo();
    expect(session.viewportStore.getState()).toEqual({
      zoom: 0.88,
      offsetX: 248,
      offsetY: 186,
    });
    session.documentStore.getState().redo();
    expect(session.viewportStore.getState()).toEqual({
      zoom: 0.88,
      offsetX: 336,
      offsetY: 98,
    });
    expect(session.documentStore.getState().history.past).toHaveLength(1);
  });

  it("T6 keeps a custom viewport through orientation, undo and redo", () => {
    const session = createSketchSession(createTestDocument());
    session.updateCanvasSize(large);
    session.viewportStore.pan(100, -40);
    const before = session.viewportStore.getState();
    session.setPageOrientation("portrait");
    expect(session.viewportStore.getState()).toBe(before);
    session.documentStore.getState().undo();
    expect(session.viewportStore.getState()).toBe(before);
    session.documentStore.getState().redo();
    expect(session.viewportStore.getState()).toBe(before);
  });

  it("T7 keeps viewport changes out of document history and preserves objects", () => {
    const initial = createTestDocument();
    const session = createSketchSession(initial);
    session.updateCanvasSize(large);
    session.viewportStore.pan(20, 40);
    session.updateCanvasSize(small);
    session.centerPage(small);
    expect(session.documentStore.getState().getDocument()).toBe(initial);
    expect(session.documentStore.getState().history.past).toHaveLength(0);
    const before = session.viewportStore.getState();
    session.documentStore
      .getState()
      .applyChange({ document: { name: "Renamed" } });
    expect(session.viewportStore.getState()).toBe(before);
  });

  it("T8 ignores invalid measurements before and after initialization", () => {
    const session = createSketchSession(createTestDocument());
    const invalid = [
      { width: 0, height: 900 },
      { width: -1, height: 900 },
      { width: Infinity, height: 900 },
      { width: NaN, height: 900 },
      { width: 1200, height: 0 },
      { width: 1200, height: -1 },
      { width: 1200, height: Infinity },
      { width: 1200, height: NaN },
    ];
    const initial = session.viewportStore.getState();
    for (const size of invalid) session.updateCanvasSize(size);
    expect(session.viewportStore.getState()).toBe(initial);
    session.updateCanvasSize(large);
    const centered = session.viewportStore.getState();
    for (const size of invalid) {
      session.updateCanvasSize(size);
      session.centerPage(size);
    }
    expect(session.viewportStore.getState()).toBe(centered);
    session.updateCanvasSize(small);
    expect(session.viewportStore.getState()).toEqual({
      zoom: 0.88,
      offsetX: 148,
      offsetY: 86,
    });
  });

  it("fits the A4 page only on initial canvas measurement", () => {
    const session = createSketchSession({
      ...createTestDocument(),
      page: {
        width: (210 * 96) / 25.4,
        height: (297 * 96) / 25.4,
      },
    });

    const firstSize = {
      width: 1200,
      height: 900,
    };

    session.updateCanvasSize(firstSize);

    const initial = session.viewportStore.getState();

    expect(initial.zoom).toBeLessThan(1);

    expect(
      initial.offsetX + (((210 * 96) / 25.4) * initial.zoom) / 2,
    ).toBeCloseTo(600);

    expect(
      initial.offsetY + (((297 * 96) / 25.4) * initial.zoom) / 2,
    ).toBeCloseTo(450);

    // User explicitly changes Zoom.
    session.viewportStore.zoomAt(1.5, {
      x: 600,
      y: 450,
    });

    const beforeResize = session.viewportStore.getState();

    // Resize must preserve the chosen Zoom.
    session.updateCanvasSize({
      width: 1000,
      height: 700,
    });

    const afterResize = session.viewportStore.getState();

    expect(afterResize.zoom).toBe(1.5);

    expect(afterResize.offsetX).toBeCloseTo(beforeResize.offsetX - 100);

    expect(afterResize.offsetY).toBeCloseTo(beforeResize.offsetY - 100);

    expect(session.documentStore.getState().history.past).toHaveLength(0);

    session.dispose();
  });
});
