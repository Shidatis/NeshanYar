import { textDefinition } from "../../items/text/definition";
import { selectAtDocumentPoint } from "../../workspace/canvas/canvasSelection";
import { describe, expect, it } from "vitest";

import { createSketchSession } from "./SketchSession";
import {
  fitPageToViewport,
  MAX_ZOOM,
  MIN_ZOOM,
  type ViewportSize,
} from "../viewport/viewport";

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

describe("E-41-E-1 Fit to Page", () => {
  const A4 = { width: 210, height: 297 };

  function docWith(page: ViewportSize, items = createTestDocument().items): SketchDocument {
    return { ...createTestDocument(), page: { ...page }, items };
  }

  function offPage(id: string): ItemOf<"rectangle"> {
    const item = rectangle(id);
    return { ...item, transform: { ...item.transform, e: -5000, f: 9000 } };
  }

  /** Page rect on screen for the current viewport. */
  function pageOnScreen(session: ReturnType<typeof createSketchSession>) {
    const { zoom, offsetX, offsetY } = session.viewportStore.getState();
    const { page } = session.documentStore.getState().getDocument();
    return {
      left: offsetX,
      top: offsetY,
      right: offsetX + page.width * zoom,
      bottom: offsetY + page.height * zoom,
    };
  }

  function expectCenteredAndInside(
    session: ReturnType<typeof createSketchSession>,
    size: ViewportSize,
  ) {
    const rect = pageOnScreen(session);
    expect((rect.left + rect.right) / 2).toBeCloseTo(size.width / 2, 9);
    expect((rect.top + rect.bottom) / 2).toBeCloseTo(size.height / 2, 9);
    // The shared contract reserves 72 CSS px (36 per side) at minimum.
    expect(rect.left).toBeGreaterThanOrEqual(36 - 1e-9);
    expect(rect.top).toBeGreaterThanOrEqual(36 - 1e-9);
    expect(rect.right).toBeLessThanOrEqual(size.width - 36 + 1e-9);
    expect(rect.bottom).toBeLessThanOrEqual(size.height - 36 + 1e-9);
  }

  it("initial fit and the Fit to Page command share one contract", () => {
    const session = createSketchSession(docWith(A4));
    const size = { width: 1200, height: 800 };
    session.updateCanvasSize(size);
    const initial = session.viewportStore.getState();
    expect(initial).toEqual(fitPageToViewport(A4, size));
    session.viewportStore.pan(123, -45);
    expect(session.fitToPage()).toBe(true);
    expect(session.viewportStore.getState()).toEqual(initial);
    session.dispose();
  });

  it("fits an A4 page centered with the initial padding", () => {
    const session = createSketchSession(docWith(A4));
    const size = { width: 900, height: 700 };
    session.updateCanvasSize(size);
    session.viewportStore.zoomAt(5, { x: 10, y: 10 });
    session.fitToPage();
    const fitZoom = Math.min(1, (900 - 72) / 210, (700 - 72) / 297);
    expect(session.viewportStore.getState().zoom).toBeCloseTo(fitZoom * 0.88, 12);
    expectCenteredAndInside(session, size);
    session.dispose();
  });

  it.each([
    ["landscape canvas (height limits)", { width: 2400, height: 500 }, "height"],
    ["portrait canvas (width limits)", { width: 500, height: 2400 }, "width"],
  ] as const)("fits in a %s", (_name, size, limit) => {
    const page = { width: 800, height: 600 };
    const session = createSketchSession(docWith(page));
    session.updateCanvasSize(size);
    session.viewportStore.pan(-300, 200);
    session.fitToPage();
    const expected =
      (limit === "height"
        ? (size.height - 72) / page.height
        : (size.width - 72) / page.width) * 0.88;
    expect(session.viewportStore.getState().zoom).toBeCloseTo(expected, 12);
    expectCenteredAndInside(session, size);
    session.dispose();
  });

  it("re-centres the whole page after pan, zoom and pan + zoom", () => {
    const session = createSketchSession(docWith({ width: 800, height: 600 }));
    const size = { width: 1280, height: 720 };
    session.updateCanvasSize(size);
    const fitted = session.viewportStore.getState();
    const scenarios: Array<() => void> = [
      () => session.viewportStore.pan(400, -250),
      () => session.viewportStore.scaleAt(1.2 ** 6, { x: 100, y: 600 }),
      () => {
        session.viewportStore.pan(-90, 33);
        session.viewportStore.zoomAt(0.07, { x: 900, y: 20 });
        session.viewportStore.pan(1000, 1000);
        session.viewportStore.scaleAt(1.2, { x: 5, y: 5 });
      },
    ];
    for (const disturb of scenarios) {
      disturb();
      expect(session.viewportStore.getState()).not.toEqual(fitted);
      expect(session.fitToPage()).toBe(true);
      expect(session.viewportStore.getState()).toEqual(fitted);
      expectCenteredAndInside(session, size);
    }
    session.dispose();
  });

  it("ignores objects outside the page and keeps the selection", () => {
    const page = { width: 800, height: 600 };
    const items = [...createTestDocument().items, offPage("OFF")];
    const session = createSketchSession(docWith(page, items));
    const size = { width: 1000, height: 900 };
    session.updateCanvasSize(size);
    session.editorStore.getState().selectItems(["A", "OFF"]);
    const selected = session.editorStore.getState().selectedIds;
    session.viewportStore.pan(700, 700);
    session.fitToPage();
    expect(session.viewportStore.getState()).toEqual(fitPageToViewport(page, size));
    expect(session.editorStore.getState().selectedIds).toBe(selected);
    expect(selected).toEqual(["A", "OFF"]);
    session.dispose();
  });

  it("uses the new canvas size after a viewport resize", () => {
    const page = { width: 800, height: 600 };
    const session = createSketchSession(docWith(page));
    session.updateCanvasSize({ width: 1400, height: 900 });
    const resized = { width: 640, height: 1100 };
    session.updateCanvasSize(resized);
    session.fitToPage();
    expect(session.viewportStore.getState()).toEqual(fitPageToViewport(page, resized));
    expectCenteredAndInside(session, resized);
    session.dispose();
  });

  it("clamps to the ViewportStore limits and centres with the final zoom", () => {
    const huge = { width: 1_000_000, height: 800_000 };
    const big = createSketchSession(docWith(huge));
    const size = { width: 400, height: 300 };
    big.updateCanvasSize(size);
    big.viewportStore.zoomAt(3, { x: 0, y: 0 });
    big.fitToPage();
    const state = big.viewportStore.getState();
    expect(state.zoom).toBe(MIN_ZOOM);
    expect(state.offsetX).toBeCloseTo((size.width - huge.width * MIN_ZOOM) / 2, 9);
    expect(state.offsetY).toBeCloseTo((size.height - huge.height * MIN_ZOOM) / 2, 9);
    big.dispose();

    // The shared contract never enlarges past 100% before the 0.88 factor,
    // so a tiny page stays at 88% (well inside MAX_ZOOM).
    const tiny = createSketchSession(docWith({ width: 0.5, height: 0.25 }));
    tiny.updateCanvasSize(size);
    tiny.viewportStore.zoomAt(MAX_ZOOM, { x: 1, y: 1 });
    tiny.fitToPage();
    expect(tiny.viewportStore.getState().zoom).toBeCloseTo(0.88, 12);
    expect(tiny.viewportStore.getState().zoom).toBeLessThanOrEqual(MAX_ZOOM);
    tiny.dispose();
  });

  it("changes neither Document, History nor the active tool", () => {
    const document = docWith({ width: 800, height: 600 });
    const session = createSketchSession(document);
    session.updateCanvasSize({ width: 1000, height: 800 });
    session.editorStore.getState().setActiveTool("hand");
    const before = session.documentStore.getState().history;
    session.viewportStore.pan(55, 66);
    session.fitToPage();
    session.fitToPage();
    const state = session.documentStore.getState();
    expect(state.getDocument()).toBe(document);
    expect(state.history).toBe(before);
    expect(state.history.past).toHaveLength(0);
    expect(state.history.future).toHaveLength(0);
    expect(session.editorStore.getState().activeToolId).toBe("hand");
    session.dispose();
  });

  it("is a safe no-op without a valid canvas size (never NaN / Infinity)", () => {
    const session = createSketchSession(docWith(A4));
    const initial = session.viewportStore.getState();
    expect(session.fitToPage()).toBe(false);
    for (const size of [
      { width: 0, height: 0 },
      { width: -10, height: 500 },
      { width: Number.NaN, height: 500 },
      { width: 500, height: Number.POSITIVE_INFINITY },
    ]) {
      session.updateCanvasSize(size);
      expect(session.fitToPage()).toBe(false);
    }
    expect(session.viewportStore.getState()).toBe(initial);
    session.updateCanvasSize({ width: 800, height: 600 });
    expect(session.fitToPage()).toBe(true);
    const { zoom, offsetX, offsetY } = session.viewportStore.getState();
    for (const value of [zoom, offsetX, offsetY]) expect(Number.isFinite(value)).toBe(true);
    session.dispose();
  });
});
