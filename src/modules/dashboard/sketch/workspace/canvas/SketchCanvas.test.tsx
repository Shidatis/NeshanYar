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

/**
 * Find an actual shape path by its exact geometry.
 *
 * Do not count all <path> elements because CanvasFooter,
 * icons and overlays can introduce additional SVG paths.
 *
 * This also avoids depending on the order of SVG attributes.
 */
function getShapePath(markup: string, pathData: string): string {
  const paths: string[] = markup.match(/<path\b[^>]*>/g) ?? [];

  const result = paths.find((path) => path?.includes(`d="${pathData}"`));

  if (!result) {
    throw new Error(`Shape path not found in SVG markup: ${pathData}`);
  }

  return result;
}

describe("SketchCanvas SVG Renderer", () => {
  it("renders a noninteractive page below shapes and a full viewport surface", () => {
    const markup = renderToStaticMarkup(<SketchCanvas document={document} viewport={{zoom: 1, offsetX: 100, offsetY: 50}} />);
    const page = markup.match(/<rect[^>]*data-drawing-page[^>]*>/)?.[0];
    expect(page).toContain('width="800"');
    expect(page).toContain('height="600"');
    expect(page).toContain('pointer-events="none"');
    expect(page).toContain('fill="white"');
    const surface = markup.match(/<rect[^>]*data-canvas-surface[^>]*>/)?.[0];
    expect(surface).toContain('x="-100"');
    expect(surface).toContain('y="-50"');
    expect(surface).toContain('pointer-events="all"');
    expect(markup.indexOf("data-drawing-page")).toBeLessThan(markup.indexOf('d="' + verticesToClosedPath(getPolygonVertices(triangle))));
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

    const triangleElement = getShapePath(markup, trianglePath);

    const starElement = getShapePath(markup, starPath);

    expect(triangleElement).toContain(`d="${trianglePath}"`);

    expect(starElement).toContain(`d="${starPath}"`);

    // Ensure two different shapes were rendered.
    expect(triangleElement).not.toBe(starElement);
  });

  it("preserves fill none and applies transforms", () => {
    const markup = renderToStaticMarkup(<SketchCanvas document={document} />);

    const trianglePath = verticesToClosedPath(getPolygonVertices(triangle));

    const starPath = verticesToClosedPath(getStarVertices(star));

    const triangleElement = getShapePath(markup, trianglePath);

    const starElement = getShapePath(markup, starPath);

    // Check the actual shape elements,
    // not unrelated SVG icons or overlays.
    expect(triangleElement).toContain('fill="none"');
    expect(starElement).toContain('fill="none"');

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

    it("renders Hairline as one screen pixel", () => {
      const markup = renderToStaticMarkup(
        <SketchCanvas document={documentWithRectangle} />,
      );

      expect(rectangle.stroke?.mode).toBe("hairline");

      expect(markup).toContain('stroke="#111"');
      expect(markup).toContain('stroke-width="1"');

      expect(markup).toContain('vector-effect="non-scaling-stroke"');

      // The document's stored width must not change.
      expect(rectangle.stroke?.width).toBe(0.288);
    });

    it("renders stroke join settings", () => {
      const markup = renderToStaticMarkup(
        <SketchCanvas document={documentWithRectangle} />,
      );

      expect(markup).toContain('stroke-linejoin="miter"');

      expect(markup).toContain('stroke-miterlimit="4"');
    });

    it("renders non-scaling stroke", () => {
      const markup = renderToStaticMarkup(
        <SketchCanvas document={documentWithRectangle} />,
      );

      expect(markup).toContain('vector-effect="non-scaling-stroke"');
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
          scaleWithObject: true,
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

      expect(markup).toContain('stroke-width="2.5"');

      const shape = markup.match(/<rect\b[^>]*transform="matrix\([^>]*>/)?.[0];
      expect(shape).toBeDefined();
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
          scaleWithObject: true,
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

      expect(markup).toContain('stroke-width="1"');

      expect(markup).toContain('vector-effect="non-scaling-stroke"');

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
          document={{
            ...documentWithRectangle,
            items: [normal],
          }}
        />,
      );

      expect(markup).toContain('stroke-width="0.288"');

      const shape = markup.match(/<rect\b[^>]*transform="matrix\([^>]*>/)?.[0];
      expect(shape).toBeDefined();
      expect(shape).not.toContain('vector-effect="non-scaling-stroke"');
    });
  });
});
