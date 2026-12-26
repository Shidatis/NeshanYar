import { ExportDiagnosticContext } from "./ExportDiagnostics";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  getPolygonVertices,
  getStarVertices,
  verticesToClosedPath,
} from "@/modules/dashboard/sketch/domain/shapes";

import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon/definition";
import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import SketchCanvas from "@/modules/dashboard/sketch/workspace/canvas/render/SketchCanvas";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { createPreviewFrameScheduler } from "@/modules/dashboard/sketch/workspace/previewFrameScheduler";
import { createSelectionPropertiesReader } from "@/modules/dashboard/sketch/workspace/selectionPropertiesSnapshot";
import { createTransformPreviewStore } from "@/modules/dashboard/sketch/workspace/transformPreview";
import { formatZoomPercent } from "@/modules/dashboard/sketch/workspace/canvasBottom/CanvasFooter";
import {
  COMPACT_MIN_WIDTH,
  DESKTOP_MIN_WIDTH,
  MIN_CANVAS_WIDTH,
  WORKSPACE_LAYOUT_HYSTERESIS,
  WORKSPACE_PANEL_WIDTH,
  isPanelInLayout,
  resolveWorkspaceLayoutMode,
  type WorkspaceLayoutMode,
} from "@/modules/dashboard/sketch/workspace/layout/workspaceLayout";

function shapeGroup(markup: string, id: string) {
  const group = markup.match(
    new RegExp(`<g data-sketch-shape-item="${id}"[^>]*>[\\s\\S]*?</g>`),
  )?.[0];
  if (!group) throw new Error(`Missing shape ${id}`);
  return group;
}

function outsideStroke(markup: string) {
  const group = shapeGroup(markup, "stroke-test");
  const stroke = group.match(/<path\b[^>]*stroke="#111"[^>]*>/)?.[0];
  expect(stroke).toContain('mask="url(#stroke-outside-');
  return stroke;
}

describe("SketchCanvas SVG Renderer", () => {
  it("renders a noninteractive page below shapes and a full viewport surface", () => {
    const markup = renderToStaticMarkup(
      <SketchCanvas
        document={document}
        viewport={{ zoom: 1, offsetX: 100, offsetY: 50 }}
      />,
    );
    const page = markup.match(/<rect[^>]*data-drawing-page[^>]*>/)?.[0];
    expect(page).toContain('width="800"');
    expect(page).toContain('height="600"');
    expect(page).toContain('pointer-events="none"');
    expect(page).toContain('fill="white"');
    const surface = markup.match(/<rect[^>]*data-canvas-surface[^>]*>/)?.[0];
    expect(surface).toContain('x="-100"');
    expect(surface).toContain('y="-50"');
    expect(surface).toContain('fill="white"');
    expect(surface).toContain('pointer-events="all"');
    expect(markup.indexOf("data-drawing-page")).toBeLessThan(
      markup.indexOf(
        'd="' + verticesToClosedPath(getPolygonVertices(triangle)),
      ),
    );
    expect(markup).toContain('preserveAspectRatio="xMinYMin meet"');
  });

  const triangle = createPolygonItem(
    {
      id: "triangle",
      center: { x: 100, y: 100 },
    },
    3,
  );

  const star = starDefinition.create({
    id: "star",
    center: { x: 300, y: 100 },
  });

  const document: SketchDocument = {
    id: "renderer-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Renderer Test",
    page: {
      width: 800,
      height: 600,
    },
    displayUnit: "mm",
    customFonts: [],
    items: [triangle, star],
  };

  it("renders exact polygon and star paths", () => {
    const markup = renderToStaticMarkup(<SketchCanvas document={document} />);

    const trianglePath = verticesToClosedPath(getPolygonVertices(triangle));

    const starPath = verticesToClosedPath(getStarVertices(star));

    const triangleElement = shapeGroup(markup, triangle.id);

    const starElement = shapeGroup(markup, star.id);

    expect(triangleElement).toContain(`d="${trianglePath}"`);

    expect(starElement).toContain(`d="${starPath}"`);

    // Ensure two different shapes were rendered.
    expect(triangleElement).not.toBe(starElement);
  });

  it("preserves fill none and applies transforms", () => {
    const markup = renderToStaticMarkup(<SketchCanvas document={document} />);

    const triangleElement = shapeGroup(markup, triangle.id);

    const starElement = shapeGroup(markup, star.id);

    // Check the actual shape elements,
    // not unrelated SVG icons or overlays.
    expect(triangleElement).toContain('fill="none" stroke="none"');
    expect(starElement).toContain('fill="none" stroke="none"');

    expect(triangleElement).toMatch(/\btransform="matrix\([^"]+\)"/);

    expect(starElement).toMatch(/\btransform="matrix\([^"]+\)"/);
  });

  it("preserves legacy star innerRatio", () => {
    const legacyStar = {
      ...star,
      innerRatio: 0.5,
    };

    const legacyDocument: SketchDocument = {
      ...document,
      items: [legacyStar],
    };

    const markup = renderToStaticMarkup(
      <SketchCanvas document={legacyDocument} />,
    );

    const expectedPath = verticesToClosedPath(getStarVertices(legacyStar));

    expect(markup).toContain(`d="${expectedPath}"`);

    expect(expectedPath).not.toBe(verticesToClosedPath(getStarVertices(star)));
  });

  it("shows drawing cursor when Rectangle tool is active", () => {
    const markup = renderToStaticMarkup(
      <SketchCanvas
        document={document}
        activeToolId="rectangle"
        selectionBounds={{
          x: 50,
          y: 50,
          width: 100,
          height: 100,
        }}
      />,
    );

    expect(markup).toContain('data-active-tool="rectangle"');

    expect(markup).toContain("cursor:crosshair");

    expect(markup).not.toContain('data-resize-handle="');
  });

  it("preserves selection handles in Select mode", () => {
    const markup = renderToStaticMarkup(
      <SketchCanvas
        document={document}
        activeToolId="select"
        selectionBounds={{
          x: 50,
          y: 50,
          width: 100,
          height: 100,
        }}
      />,
    );

    expect(markup).toContain('data-active-tool="select"');

    expect(markup).toContain('data-resize-handle="top-left"');
  });

  describe("SketchCanvas Stroke Rendering", () => {
    const rectangle = rectangleDefinition.create({
      id: "stroke-test",
      center: { x: 200, y: 150 },
    });

    const documentWithRectangle: SketchDocument = {
      id: "stroke-document",
      schemaVersion: SKETCH_SCHEMA_VERSION,
      name: "Stroke Test",
      page: {
        width: 800,
        height: 600,
      },
      displayUnit: "mm",
      customFonts: [],
      items: [rectangle],
    };

    it("displays the default numeric stroke at a minimum of one screen pixel", () => {
      const markup = renderToStaticMarkup(
        <SketchCanvas document={documentWithRectangle} />,
      );

      expect(rectangle.stroke?.mode).toBe("normal");


      const width = outsideStroke(markup).match(/stroke-width="([^"]+)"/)?.[1];
      expect(Number(width) / 2).toBe(1);

      // The document's stored width must not change.
      expect(rectangle.stroke?.width).toBeCloseTo((0.2 * 96) / 25.4);
    });

    it("distinguishes 0.02 cm from 0.07 cm when both project below one pixel", () => {
      if (!rectangle.stroke) throw new Error("Expected default stroke");
      const stroke = rectangle.stroke;
      const widths = [0.02, 0.07].map(cm => {
        const item = { ...rectangle, stroke: { ...stroke, width: cm * 96 / 2.54 } };
        const markup = renderToStaticMarkup(
          <SketchCanvas
            viewport={{ zoom: 0.1, offsetX: 0, offsetY: 0 }}
            document={{ ...documentWithRectangle, items: [item] }}
          />,
        );
        return Number(outsideStroke(markup).match(/stroke-width="([^"]+)"/)?.[1]) / 2;
      });
      expect(widths[0]).toBeCloseTo(1);
      expect(widths[1]).toBeCloseTo(1.9);
    });

    it("renders stroke join settings", () => {
      const markup = renderToStaticMarkup(
        <SketchCanvas document={documentWithRectangle} />,
      );

      expect(markup).toContain('stroke-linejoin="miter"');

      expect(markup).toContain('stroke-miterlimit="4"');
    });

    it("scales numeric strokes without synthetic opacity", () => {
      const markup = renderToStaticMarkup(
        <SketchCanvas document={documentWithRectangle} viewport={{ zoom: 2, offsetX: 0, offsetY: 0 }} />,
      );

      expect(outsideStroke(markup)).not.toContain("non-scaling-stroke");
      expect(outsideStroke(markup)).not.toContain("stroke-opacity");
    });

    it("preserves legacy shapes without stroke", () => {
      const legacy = {
        ...rectangle,
        stroke: null,
      };

      const markup = renderToStaticMarkup(
        <SketchCanvas
          document={{
            ...documentWithRectangle,
            items: [legacy],
          }}
        />,
      );

      expect(markup).toContain('stroke="none"');
    });

    it("supports scalable normal strokes", () => {
      if (!rectangle.stroke) {
        throw new Error("Expected default stroke");
      }

      const scalable = {
        ...rectangle,
        stroke: {
          ...rectangle.stroke,
          mode: "normal" as const,
          width: 2.5,
        },
      };

      const markup = renderToStaticMarkup(
        <SketchCanvas
          document={{
            ...documentWithRectangle,
            items: [scalable],
          }}
        />,
      );

      const shape = outsideStroke(markup);
      // The outside mask hides the inner half of the doubled stroke.
      expect(shape).toContain('stroke-width="5"');
      expect(shape).not.toContain('vector-effect="non-scaling-stroke"');
    });

    it("keeps Hairline at one pixel regardless of stored width", () => {
      if (!rectangle.stroke) {
        throw new Error("Expected default stroke");
      }

      const hairline = {
        ...rectangle,
        stroke: {
          ...rectangle.stroke,
          mode: "hairline" as const,
          width: 4,
        },
      };

      const markup = renderToStaticMarkup(
        <SketchCanvas
          document={{
            ...documentWithRectangle,
            items: [hairline],
          }}
        />,
      );

      expect(outsideStroke(markup)).toContain('stroke-width="2"');

      expect(outsideStroke(markup)).toContain('vector-effect="non-scaling-stroke"');

      expect(hairline.stroke.width).toBe(4);
    });

    it("preserves thin Normal stroke widths", () => {
      if (!rectangle.stroke) {
        throw new Error("Expected default stroke");
      }

      const normal = {
        ...rectangle,
        stroke: {
          ...rectangle.stroke,
          mode: "normal" as const,
          width: 0.288,
        },
      };

      const markup = renderToStaticMarkup(
        <SketchCanvas
          viewport={{ zoom: 4, offsetX: 0, offsetY: 0 }}
          document={{
            ...documentWithRectangle,
            items: [normal],
          }}
        />,
      );

      const shape = outsideStroke(markup);
      // The outside mask hides the inner half of the doubled stroke.
      expect(shape).toContain('stroke-width="0.576"');
      expect(shape).not.toContain('vector-effect="non-scaling-stroke"');

      const zoomedOut = outsideStroke(renderToStaticMarkup(
        <SketchCanvas
          viewport={{ zoom: 0.25, offsetX: 0, offsetY: 0 }}
          document={{ ...documentWithRectangle, items: [normal] }}
        />,
      ));
      expect(zoomedOut).toContain('stroke-width="2"');
      expect(zoomedOut).toContain('vector-effect="non-scaling-stroke"');
      expect(normal.stroke.width).toBe(0.288);
    });
  });
});

describe("E-41-E-1 Fit to Page footer button", () => {
  const document: SketchDocument = {
    id: "fit-button",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Fit Button",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [],
  };

  it("renders a native, keyboard-activatable, labelled action button", () => {
    const markup = renderToStaticMarkup(
      <SketchCanvas document={document} activeToolId="hand" />,
    );
    const button = markup.match(/<button\b[^>]*data-fit-to-page[^>]*>/)?.[0];
    expect(button).toBeDefined();
    // Native <button type="button">: Enter / Space activation and focus.
    expect(button).toContain('type="button"');
    expect(button).toContain('aria-label="Fit to Page"');
    expect(button).toContain('aria-label="Fit to Page"');
    expect(button).not.toContain('tabindex="-1"');
    expect(button).not.toContain("disabled");
    // A one-shot command, never a persistent tool: no active / pressed state.
    expect(button).not.toContain("aria-pressed");
    expect(button).not.toContain("aria-selected");
    expect(button).not.toContain("data-active");
    // The button sits in the footer, outside the drawing surface.
    expect(markup.indexOf("data-fit-to-page")).toBeGreaterThan(
      markup.indexOf("data-canvas-surface"),
    );
    expect(markup.indexOf("data-fit-to-page")).toBeGreaterThan(
      markup.indexOf("زوم:"),
    );
    expect(markup).toContain('data-active-tool="hand"');
  });
});

describe("E-41-E-1-Fix zoom display contract and responsive footer", () => {
  const document: SketchDocument = {
    id: "footer-display",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Footer Display",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [],
  };

  it.each([
    [37.159259, 37.16],
    [27.90864197530864, 27.91],
    [50, 50],
    [50.004, 50],
    [12.5, 12.5],
    [5, 5],
    [3200, 3200],
    [100.999, 101],
  ])("formats %s%% for display as %s%%", (input, expected) => {
    expect(formatZoomPercent(input)).toBe(expected);
  });

  it("passes non-finite values through unchanged", () => {
    expect(formatZoomPercent(Number.NaN)).toBeNaN();
    expect(formatZoomPercent(Number.POSITIVE_INFINITY)).toBe(
      Number.POSITIVE_INFINITY,
    );
  });

  it("shows rounded zoom without an input while the viewport keeps the real zoom", () => {
    const viewport = Object.freeze({
      zoom: 0.3715925925925926,
      offsetX: 10,
      offsetY: 20,
    });
    const markup = renderToStaticMarkup(
      <SketchCanvas document={document} viewport={viewport} />,
    );
    expect(markup).toContain("37.16%");
    expect(markup).not.toContain("37.159");
    expect(markup).not.toMatch(/<input[^>]*value="37.16"/);
    expect(viewport.zoom).toBe(0.3715925925925926);
  });

  it("keeps the footer on one row: operation status truncates at narrow widths", () => {
    const markup = renderToStaticMarkup(<SketchCanvas document={document} />);
    const hint = markup.match(/<p[^>]*title="[^"]*"[^>]*>/)?.[0];
    expect(hint).toContain("truncate");
    expect(hint).toContain('role="status"');
    expect(markup).toMatch(/class="[^"]*@container[^"]*"/);
    expect(markup).toMatch(/class="[^"]*whitespace-nowrap[^"]*"/);
    expect(markup).toContain("shrink-0");
  });
});

describe("E-41-F-1 responsive workspace layout", () => {
  it("derives the thresholds from the panel widths and the minimum canvas width", () => {
    expect(MIN_CANVAS_WIDTH).toBe(560);
    expect(COMPACT_MIN_WIDTH).toBe(
      MIN_CANVAS_WIDTH +
        WORKSPACE_PANEL_WIDTH.palette +
        WORKSPACE_PANEL_WIDTH.layers,
    );
    expect(DESKTOP_MIN_WIDTH).toBe(
      COMPACT_MIN_WIDTH + WORKSPACE_PANEL_WIDTH.settings,
    );
    expect([COMPACT_MIN_WIDTH, DESKTOP_MIN_WIDTH]).toEqual([900, 1228]);
  });

  it("maps the reference container widths to a mode (harness root = window - 10)", () => {
    const cases: Array<[number, WorkspaceLayoutMode]> = [
      [310, "narrow"],
      [365, "narrow"],
      [412, "narrow"],
      [566, "narrow"],
      [758, "narrow"],
      [1014, "compact"],
      [1430, "desktop"],
    ];
    for (const [width, mode] of cases) {
      expect(resolveWorkspaceLayoutMode(width, null)).toBe(mode);
    }
  });

  it("keeps the canvas column at or above the minimum in compact and desktop", () => {
    for (const width of [COMPACT_MIN_WIDTH, 1014, DESKTOP_MIN_WIDTH - 1]) {
      expect(resolveWorkspaceLayoutMode(width, null)).toBe("compact");
      expect(
        width - WORKSPACE_PANEL_WIDTH.palette - WORKSPACE_PANEL_WIDTH.layers,
      ).toBeGreaterThanOrEqual(MIN_CANVAS_WIDTH);
    }
    expect(
      DESKTOP_MIN_WIDTH -
        WORKSPACE_PANEL_WIDTH.palette -
        WORKSPACE_PANEL_WIDTH.layers -
        WORKSPACE_PANEL_WIDTH.settings,
    ).toBe(MIN_CANVAS_WIDTH);
  });

  it("narrows immediately but widens only past the hysteresis band", () => {
    const h = WORKSPACE_LAYOUT_HYSTERESIS;
    expect(resolveWorkspaceLayoutMode(DESKTOP_MIN_WIDTH - 1, "desktop")).toBe(
      "compact",
    );
    expect(resolveWorkspaceLayoutMode(COMPACT_MIN_WIDTH - 1, "compact")).toBe(
      "narrow",
    );
    expect(resolveWorkspaceLayoutMode(COMPACT_MIN_WIDTH - 1, "desktop")).toBe(
      "narrow",
    );
    expect(resolveWorkspaceLayoutMode(COMPACT_MIN_WIDTH, "narrow")).toBe(
      "narrow",
    );
    expect(
      resolveWorkspaceLayoutMode(COMPACT_MIN_WIDTH + h - 1, "narrow"),
    ).toBe("narrow");
    expect(resolveWorkspaceLayoutMode(COMPACT_MIN_WIDTH + h, "narrow")).toBe(
      "compact",
    );
    expect(
      resolveWorkspaceLayoutMode(DESKTOP_MIN_WIDTH + h - 1, "compact"),
    ).toBe("compact");
    expect(resolveWorkspaceLayoutMode(DESKTOP_MIN_WIDTH + h, "compact")).toBe(
      "desktop",
    );
    expect(
      resolveWorkspaceLayoutMode(DESKTOP_MIN_WIDTH + h - 1, "narrow"),
    ).toBe("compact");
    expect(resolveWorkspaceLayoutMode(DESKTOP_MIN_WIDTH + h, "narrow")).toBe(
      "desktop",
    );
  });

  it("is stable: re-resolving the same width never flips the mode", () => {
    for (const width of [
      300, 899, 900, 923, 924, 1227, 1228, 1251, 1252, 1600,
    ]) {
      for (const start of ["narrow", "compact", "desktop"] as const) {
        const once = resolveWorkspaceLayoutMode(width, start);
        expect(resolveWorkspaceLayoutMode(width, once)).toBe(once);
      }
    }
  });

  it("keeps the previous mode for invalid widths", () => {
    for (const width of [0, -10, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(resolveWorkspaceLayoutMode(width, "compact")).toBe("compact");
      expect(resolveWorkspaceLayoutMode(width, null)).toBeNull();
    }
  });

  it("lists which panels stay in the permanent layout per mode", () => {
    expect(
      ["settings", "palette", "layers"].map((p) =>
        isPanelInLayout(p as never, "desktop"),
      ),
    ).toEqual([true, true, true]);
    expect(
      ["settings", "palette", "layers"].map((p) =>
        isPanelInLayout(p as never, "compact"),
      ),
    ).toEqual([false, true, true]);
    expect(
      ["settings", "palette", "layers"].map((p) =>
        isPanelInLayout(p as never, "narrow"),
      ),
    ).toEqual([false, false, false]);
  });

  it("shows the canvas toolbar only below xl", () => {
    const document: SketchDocument = {
      id: "layout-test",
      schemaVersion: SKETCH_SCHEMA_VERSION,
      name: "Layout Test",
      page: { width: 800, height: 600 },
      displayUnit: "mm",
      customFonts: [],
      items: [],
    };
    const markup = renderToStaticMarkup(<SketchCanvas document={document} />);
    expect(markup).toMatch(/<div class="w-full shrink-0 xl:hidden">[\s\S]*?aria-label="canvas-interaction-tools"/);
    expect(markup).toContain('aria-label="برش"');
    expect(markup).toMatch(/class="[^"]*relative[^"]*flex[^"]*min-h-0[^"]*"/);
  });
});
describe("T-150 drag preview scheduling", () => {
  function manualFrames() {
    const queue = new Map<number, () => void>();
    let next = 1;
    return {
      api: {
        request: (callback: () => void) => {
          const handle = next++;
          queue.set(handle, callback);
          return handle;
        },
        cancel: (handle: number) => {
          queue.delete(handle);
        },
      },
      pending: () => queue.size,
      tick: () => {
        const callbacks = [...queue.values()];
        queue.clear();
        callbacks.forEach((callback) => callback());
      },
    };
  }

  it("runs only the latest pointer job, once per frame", () => {
    const frames = manualFrames();
    const scheduler = createPreviewFrameScheduler(frames.api);
    const applied: number[] = [];

    for (let x = 1; x <= 5; x++) scheduler.schedule(() => applied.push(x));

    expect(frames.pending()).toBe(1);
    expect(applied).toEqual([]);
    frames.tick();
    expect(applied).toEqual([5]);
    expect(scheduler.isPending()).toBe(false);

    scheduler.schedule(() => applied.push(6));
    expect(frames.pending()).toBe(1);
    frames.tick();
    expect(applied).toEqual([5, 6]);
  });

  it("cancel drops the pending frame so no stale preview runs after finish", () => {
    const frames = manualFrames();
    const scheduler = createPreviewFrameScheduler(frames.api);
    const applied: string[] = [];

    scheduler.schedule(() => applied.push("stale"));
    scheduler.cancel();
    frames.tick();

    expect(applied).toEqual([]);
    expect(frames.pending()).toBe(0);
    expect(scheduler.isPending()).toBe(false);
    expect(() => scheduler.cancel()).not.toThrow();
  });

  it("flush applies the latest job synchronously exactly once", () => {
    const frames = manualFrames();
    const scheduler = createPreviewFrameScheduler(frames.api);
    const applied: number[] = [];

    scheduler.schedule(() => applied.push(1));
    scheduler.schedule(() => applied.push(2));
    scheduler.flush();
    frames.tick();

    expect(applied).toEqual([2]);
    expect(frames.pending()).toBe(0);
  });
});

describe("T-150 stable W / H / Rotation snapshot", () => {
  const first = rectangleDefinition.create({
    id: "r1",
    center: { x: 200, y: 200 },
  });
  const second = rectangleDefinition.create({
    id: "r2",
    center: { x: 400, y: 300 },
  });
  const baseDocument: SketchDocument = {
    id: "t150-properties",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "T-150",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [first, second],
  };

  function setup(selected: string[]) {
    const session = createSketchSession(baseDocument);
    session.editorStore.getState().selectItems(selected, "replace");
    const previewStore = createTransformPreviewStore();
    const reader = createSelectionPropertiesReader(session, previewStore);
    return { session, previewStore, reader };
  }

  function translated(
    document: SketchDocument,
    dx: number,
    dy: number,
  ): SketchDocument {
    return {
      ...document,
      items: document.items.map((item) => ({
        ...item,
        transform: {
          ...item.transform,
          e: item.transform.e + dx,
          f: item.transform.f + dy,
        },
      })),
    };
  }

  it("keeps the same snapshot object for a Move preview (values unchanged)", () => {
    const { session, previewStore, reader } = setup(["r1"]);
    const initial = reader.getSnapshot();
    expect(initial).not.toBeNull();
    expect(reader.getSnapshot()).toBe(initial);

    const document = session.documentStore.getState().getDocument();
    previewStore.set({
      document: translated(document, 37, -12),
      rotationDeltaDegrees: 0,
    });
    expect(reader.getSnapshot()).toBe(initial);

    previewStore.set({
      document: translated(document, 80, 5),
      rotationDeltaDegrees: 0,
    });
    expect(reader.getSnapshot()).toBe(initial);
  });

  it("returns new live values when a Resize preview changes W / H", () => {
    const { session, previewStore, reader } = setup(["r1"]);
    const initial = reader.getSnapshot()!;
    const document = session.documentStore.getState().getDocument();
    const resized: SketchDocument = {
      ...document,
      items: document.items.map((item) =>
        item.id === "r1"
          ? {
              ...item,
              transform: { ...item.transform, a: item.transform.a * 2 },
            }
          : item,
      ),
    };

    previewStore.set({ document: resized, rotationDeltaDegrees: 0 });
    const live = reader.getSnapshot()!;

    expect(live).not.toBe(initial);
    expect(live.width).toBeCloseTo(initial.width * 2, 10);
    expect(live.height).toBe(initial.height);

    previewStore.set(null);
    expect(reader.getSnapshot()).toEqual(initial);
  });

  it("adds the preview rotation delta for a multi-selection and notifies subscribers", () => {
    const { previewStore, reader, session } = setup(["r1", "r2"]);
    const initial = reader.getSnapshot()!;
    expect(initial.id).toBe("r1|r2");

    let notified = 0;
    const unsubscribe = reader.subscribe(() => notified++);
    const document = session.documentStore.getState().getDocument();
    previewStore.set({ document, rotationDeltaDegrees: 30 });

    expect(notified).toBeGreaterThan(0);
    const live = reader.getSnapshot()!;
    expect(live).not.toBe(initial);
    expect(live.rotation).toBeCloseTo(initial.rotation + 30, 10);
    expect(live.width).toBe(initial.width);

    unsubscribe();
    previewStore.set(null);
    expect(notified).toBe(1);
  });
});

it("centers export errors on the canvas without modifying the document", () => {
  const session = createSketchSession({
    id: "diagnostic", name: "test", schemaVersion: SKETCH_SCHEMA_VERSION,
    page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [], items: [],
  });
  const before = session.documentStore.getState().getDocument();
  session.updateCanvasSize({ width: 800, height: 600 });
  const point = { x: 2540, y: 1270 };
  const issues = [{ index: 1, d: "M0 0L5080 2540L0 2540L5080 0Z", point }];
  session.focusExportPoint({ x: 96, y: 48 });
  const viewport = session.viewportStore.getState();
  expect(viewport.zoom * 96 + viewport.offsetX).toBeCloseTo(400);
  expect(viewport.zoom * 48 + viewport.offsetY).toBeCloseTo(300);
  const markup = renderToStaticMarkup(
    <ExportDiagnosticContext.Provider value={{
      report: { active: 0, issues }, focus: () => {}, dismiss: () => {},
    }}>
      <SketchCanvas document={before} viewport={viewport} />
    </ExportDiagnosticContext.Provider>,
  );
  expect(markup).toContain("data-export-markers");
  const marker = markup.match(/translate\(([-.0-9]+) ([-.0-9]+)\) scale\([^)]+\)"><circle r="12"/);
  expect(Number(marker?.[1])).toBeCloseTo(96);
  expect(Number(marker?.[2])).toBeCloseTo(48);
  expect(session.documentStore.getState().getDocument()).toBe(before);
  session.dispose();
});
