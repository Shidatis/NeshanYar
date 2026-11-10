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
} from "@/modules/dashboard/sketch/application/viewport/viewport";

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
    const next = zoomViewportAt(createViewportState(), 100, { x: 0, y: 0 });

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
});
