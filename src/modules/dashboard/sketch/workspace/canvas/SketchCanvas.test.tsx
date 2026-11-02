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

import SketchCanvas from "@/modules/dashboard/sketch/workspace/canvas/SketchCanvas";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

describe("SketchCanvas SVG Renderer", () => {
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

    expect(markup).toContain(`d="${trianglePath}"`);

    expect(markup).toContain(`d="${starPath}"`);

    expect(markup.match(/<path\b/g)).toHaveLength(2);
  });

  it("preserves fill none and applies transforms", () => {
    const markup = renderToStaticMarkup(<SketchCanvas document={document} />);

    expect(markup.match(/fill="none"/g)).toHaveLength(2);

    expect(markup.match(/transform="matrix\(/g)).toHaveLength(2);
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

  describe("SketchCanvas Stroke Rendering", () => {
    const rectangle = rectangleDefinition.create({
      id: "stroke-test",
      center: { x: 200, y: 150 },
    });

    const documentWithRectangle: SketchDocument = {
      id: "stroke-document",
      schemaVersion: SKETCH_SCHEMA_VERSION,
      name: "Stroke Test",
      page: { width: 800, height: 600 },
      displayUnit: "mm",
      customFonts: [],
      items: [rectangle],
    };

    it("renders real hairline-like outline", () => {
      const markup = renderToStaticMarkup(
        <SketchCanvas document={documentWithRectangle} />,
      );

      expect(markup).toContain('fill="none"');
      expect(markup).toContain('stroke="#111"');
      expect(markup).toContain('stroke-width="0.288"');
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

    it("supports scalable strokes", () => {
      if (!rectangle.stroke) {
        throw new Error("Expected default stroke");
      }

      const scalable = {
        ...rectangle,
        stroke: {
          ...rectangle.stroke,
          scaleWithObject: true,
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

      expect(markup).not.toContain('vector-effect="non-scaling-stroke"');
    });
  });
});
