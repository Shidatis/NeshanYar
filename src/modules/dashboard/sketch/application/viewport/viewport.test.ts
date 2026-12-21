import { describe, expect, it } from "vitest";

import {
  INITIAL_VIEWPORT,
  MIN_ZOOM,
  MAX_ZOOM,
  createViewportState,
  documentToScreen,
  screenToDocument,
  panViewport,
  zoomViewportAt,
  scaleViewportAt,
  fitPageToViewport,
} from "@/modules/dashboard/sketch/application/viewport/viewport";

import { createViewportStore } from "./ViewportStore";

describe("Sketch Viewport", () => {
  it("initializes at 100% zoom", () => {
    const viewport = createViewportState();

    expect(viewport).toEqual({
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
    });
  });

  it("creates independent states", () => {
    const first = createViewportState();
    const second = createViewportState();

    expect(first).not.toBe(second);
    expect(first).toEqual(INITIAL_VIEWPORT);
  });

  it("converts document to screen", () => {
    const viewport = {
      zoom: 2,
      offsetX: 50,
      offsetY: 20,
    };

    expect(
      documentToScreen(viewport, {
        x: 100,
        y: 80,
      }),
    ).toEqual({
      x: 250,
      y: 180,
    });
  });

  it("converts screen to document", () => {
    const viewport = {
      zoom: 2,
      offsetX: 50,
      offsetY: 20,
    };

    expect(
      screenToDocument(viewport, {
        x: 250,
        y: 180,
      }),
    ).toEqual({
      x: 100,
      y: 80,
    });
  });

  it("pans without changing zoom", () => {
    const viewport = createViewportState();

    const next = panViewport(viewport, 40, -25);

    expect(next).toEqual({
      zoom: 1,
      offsetX: 40,
      offsetY: -25,
    });

    expect(viewport.offsetX).toBe(0);
  });

  it("keeps anchor fixed while zooming", () => {
    const viewport = {
      zoom: 1,
      offsetX: 30,
      offsetY: 20,
    };

    const anchor = {
      x: 200,
      y: 150,
    };

    const documentPoint = screenToDocument(viewport, anchor);

    const next = zoomViewportAt(viewport, 2.5, anchor);

    const screenPoint = documentToScreen(next, documentPoint);

    expect(screenPoint.x).toBeCloseTo(anchor.x);
    expect(screenPoint.y).toBeCloseTo(anchor.y);
  });

  it("supports relative zoom", () => {
    const viewport = createViewportState();

    const next = scaleViewportAt(viewport, 1.5, { x: 100, y: 100 });

    expect(next.zoom).toBe(1.5);
  });

  it("limits minimum zoom", () => {
    const next = zoomViewportAt(createViewportState(), 0.001, { x: 0, y: 0 });

    expect(next.zoom).toBe(MIN_ZOOM);
  });

  it("limits maximum zoom", () => {
    const next = zoomViewportAt(createViewportState(), MAX_ZOOM * 2, { x: 0, y: 0 });

    expect(next.zoom).toBe(MAX_ZOOM);
  });

  it("does not mutate original viewport", () => {
    const viewport = createViewportState();

    zoomViewportAt(viewport, 3, { x: 100, y: 100 });

    expect(viewport).toEqual(INITIAL_VIEWPORT);
  });

  it("rejects invalid zoom values", () => {
    expect(() =>
      zoomViewportAt(createViewportState(), -1, { x: 0, y: 0 }),
    ).toThrow();

    expect(() =>
      zoomViewportAt(createViewportState(), Number.NaN, { x: 0, y: 0 }),
    ).toThrow();
  });

  it("rejects invalid pan values", () => {
    expect(() =>
      panViewport(createViewportState(), Number.POSITIVE_INFINITY, 0),
    ).toThrow();
  });

  it("preserves document-screen round trip", () => {
    const viewport = {
      zoom: 1.75,
      offsetX: -120,
      offsetY: 85,
    };

    const original = {
      x: 243.125,
      y: -65.5,
    };

    const screen = documentToScreen(viewport, original);

    const restored = screenToDocument(viewport, screen);

    expect(restored.x).toBeCloseTo(original.x);
    expect(restored.y).toBeCloseTo(original.y);
  });

  it("fits and centers an A4 page in the canvas", () => {
    const page = {
      width: (210 * 96) / 25.4,
      height: (297 * 96) / 25.4,
    };

    const canvas = {
      width: 1200,
      height: 900,
    };

    const viewport = fitPageToViewport(page, canvas);

    // The A4 page requires zooming out.
    expect(viewport.zoom).toBeLessThan(1);
    expect(viewport.zoom).toBeGreaterThanOrEqual(MIN_ZOOM);

    // Page center must match Canvas center.
    const pageCenterX = viewport.offsetX + (page.width * viewport.zoom) / 2;

    const pageCenterY = viewport.offsetY + (page.height * viewport.zoom) / 2;

    expect(pageCenterX).toBeCloseTo(canvas.width / 2);
    expect(pageCenterY).toBeCloseTo(canvas.height / 2);

    // The entire page should remain visible.
    expect(viewport.offsetX).toBeGreaterThanOrEqual(0);
    expect(viewport.offsetY).toBeGreaterThanOrEqual(0);

    expect(viewport.offsetX + page.width * viewport.zoom).toBeLessThanOrEqual(
      canvas.width,
    );

    expect(viewport.offsetY + page.height * viewport.zoom).toBeLessThanOrEqual(
      canvas.height,
    );
  });

  it("does not enlarge small pages beyond the fit limit", () => {
    const viewport = fitPageToViewport(
      { width: 200, height: 300 },
      { width: 1600, height: 1000 },
    );

    expect(viewport.zoom).toBeCloseTo(0.88);
  });

  it("rejects invalid page dimensions", () => {
    expect(() =>
      fitPageToViewport(
        { width: 0, height: 100 },
        { width: 1200, height: 900 },
      ),
    ).toThrow();

    expect(() =>
      fitPageToViewport(
        { width: 800, height: 600 },
        { width: Number.NaN, height: 900 },
      ),
    ).toThrow();
  });
});

describe("E-41-C-2 — Relative Zoom Store", () => {
  it("scales around the anchor and handles consecutive steps", () => {
    const store = createViewportStore();

    const anchor = { x: 300, y: 200 };

    const originalPoint = screenToDocument(store.getState(), anchor);

    // First wheel step: zoom in.
    store.scaleAt(1.2, anchor);

    expect(store.getState().zoom).toBeCloseTo(1.2);

    // Second wheel step: zoom in again.
    store.scaleAt(1.2, anchor);

    expect(store.getState().zoom).toBeCloseTo(1.44);

    // One wheel step in the opposite direction.
    store.scaleAt(1 / 1.2, anchor);

    expect(store.getState().zoom).toBeCloseTo(1.2);

    // The document point under the cursor must stay fixed.
    const screenPoint = documentToScreen(store.getState(), originalPoint);

    expect(screenPoint.x).toBeCloseTo(anchor.x);
    expect(screenPoint.y).toBeCloseTo(anchor.y);

    store.dispose();
  });

  it("respects zoom limits", () => {
    const store = createViewportStore();
    const anchor = { x: 100, y: 100 };

    store.scaleAt(MAX_ZOOM * 2, anchor);
    expect(store.getState().zoom).toBe(MAX_ZOOM);

    store.scaleAt(0.00001, anchor);
    expect(store.getState().zoom).toBe(MIN_ZOOM);

    store.dispose();
  });
});

describe("E-41-D-3 — Viewport integration", () => {
  const ZOOMS = [0.5, 1, 2, 4];

  it("pan moves only the offset, in CSS px, independent of zoom (50/100/200/400%)", () => {
    for (const zoom of ZOOMS) {
      const store = createViewportStore();
      store.setViewport({ zoom, offsetX: 13.25, offsetY: -7.5 });
      const doc = { x: 120, y: 80 };
      const before = documentToScreen(store.getState(), doc);
      store.pan(37, -19);
      const after = documentToScreen(store.getState(), doc);
      expect(store.getState().zoom).toBe(zoom);
      expect(after.x - before.x).toBeCloseTo(37, 9);
      expect(after.y - before.y).toBeCloseTo(-19, 9);
      store.dispose();
    }
  });

  it("zoom keeps the anchor fixed at every zoom level, before and after a pan", () => {
    for (const zoom of ZOOMS) {
      const store = createViewportStore();
      store.setViewport({ zoom, offsetX: 40, offsetY: 25 });
      store.pan(-63, 41);
      const anchor = { x: 311, y: 207 };
      const docUnderAnchor = screenToDocument(store.getState(), anchor);
      store.scaleAt(1.2, anchor);
      store.zoomAt(zoom * 1.7, anchor);
      const back = documentToScreen(store.getState(), docUnderAnchor);
      expect(back.x).toBeCloseTo(anchor.x, 9);
      expect(back.y).toBeCloseTo(anchor.y, 9);
      store.dispose();
    }
  });

  it("many mixed pans leave no cumulative error (sum of deltas)", () => {
    const store = createViewportStore();
    store.setViewport({ zoom: 0.508, offsetX: 259.4, offsetY: 74.88 });
    const deltas = [
      [30, 10], [-50, 20], [17, -33], [0.5, 0.25], [-0.75, 1.5],
    ];
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < 40; i++) {
      for (const [dx, dy] of deltas) {
        store.pan(dx, dy);
        sx += dx;
        sy += dy;
      }
    }
    expect(store.getState().offsetX).toBeCloseTo(259.4 + sx, 9);
    expect(store.getState().offsetY).toBeCloseTo(74.88 + sy, 9);
    expect(store.getState().zoom).toBe(0.508);
    store.dispose();
  });

  it("the store never accepts NaN / Infinity / non-positive zoom and keeps its state", () => {
    const store = createViewportStore();
    store.setViewport({ zoom: 2, offsetX: 10, offsetY: 20 });
    const before = store.getState();
    const bad = [
      { zoom: Number.NaN, offsetX: 0, offsetY: 0 },
      { zoom: 1, offsetX: Number.POSITIVE_INFINITY, offsetY: 0 },
      { zoom: 1, offsetX: 0, offsetY: Number.NaN },
      { zoom: 0, offsetX: 0, offsetY: 0 },
      { zoom: -1, offsetX: 0, offsetY: 0 },
    ];
    for (const next of bad) {
      expect(() => store.setViewport(next)).toThrow();
      expect(store.getState()).toBe(before);
    }
    expect(() => store.pan(Number.NaN, 0)).toThrow();
    expect(() => store.zoomAt(Number.POSITIVE_INFINITY, { x: 0, y: 0 })).toThrow();
    expect(() => store.scaleAt(1.2, { x: Number.NaN, y: 0 })).toThrow();
    expect(store.getState()).toBe(before);
    store.dispose();
  });

  it("setViewport clamps zoom to the min / max limits", () => {
    const store = createViewportStore();
    store.setViewport({ zoom: MAX_ZOOM * 2, offsetX: 0, offsetY: 0 });
    expect(store.getState().zoom).toBe(MAX_ZOOM);
    store.setViewport({ zoom: 0.0001, offsetX: 0, offsetY: 0 });
    expect(store.getState().zoom).toBe(MIN_ZOOM);
    store.dispose();
  });

  it("a pan restore (cancel) returns exactly to the captured viewport", () => {
    const store = createViewportStore();
    store.setViewport({ zoom: 1.44, offsetX: 3.3, offsetY: 4.4 });
    const initial = { ...store.getState() };
    store.pan(12.5, -8);
    store.pan(-3, 30);
    store.setViewport(initial);
    expect(store.getState()).toEqual(initial);
    store.dispose();
  });
});