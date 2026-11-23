import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { getMarqueeRect } from "./marqueeGeometry";

import { getMarqueeSelectedIds } from "./marqueeSelection";

describe("Marquee Selection", () => {
  function createDocument(): SketchDocument {
    return {
      id: "marquee-test",
      schemaVersion: SKETCH_SCHEMA_VERSION,
      name: "Marquee Test",
      page: {
        width: 1400,
        height: 800,
      },
      displayUnit: "mm",
      customFonts: [],
      items: [
        rectangleDefinition.create({
          id: "rect-a",
          center: { x: 150, y: 200 },
        }),
        rectangleDefinition.create({
          id: "rect-b",
          center: { x: 450, y: 200 },
        }),
        rectangleDefinition.create({
          id: "rect-c",
          center: { x: 750, y: 200 },
        }),
      ],
    };
  }

  function getBounds(document: SketchDocument, ids: string[]) {
    const bounds = getSelectionGeometryBounds(
      document,
      ids,
      resolveSketchGeometryBounds,
    );

    if (!bounds) {
      throw new Error("Expected geometry bounds");
    }

    return bounds;
  }

  function expandBounds(
    bounds: {
      x: number;
      y: number;
      width: number;
      height: number;
    },
    padding = 10,
  ) {
    return {
      x: bounds.x - padding,
      y: bounds.y - padding,
      width: bounds.width + padding * 2,
      height: bounds.height + padding * 2,
    };
  }

  it("selects a single enclosed shape", () => {
    const document = createDocument();
    const bounds = getBounds(document, ["rect-a"]);

    expect(getMarqueeSelectedIds(document, expandBounds(bounds))).toEqual([
      "rect-a",
    ]);
  });

  it("selects multiple enclosed shapes", () => {
    const document = createDocument();
    const bounds = getBounds(document, ["rect-a", "rect-b"]);

    expect(getMarqueeSelectedIds(document, expandBounds(bounds))).toEqual([
      "rect-a",
      "rect-b",
    ]);
  });

  it("excludes partially enclosed shapes", () => {
    const document = createDocument();

    const a = getBounds(document, ["rect-a"]);
    const b = getBounds(document, ["rect-b"]);

    const left = a.x - 10;
    const right = b.x + b.width / 2;

    const marquee = {
      x: left,
      y: a.y - 10,
      width: right - left,
      height: a.height + 20,
    };

    expect(getMarqueeSelectedIds(document, marquee)).toEqual(["rect-a"]);
  });

  it("ignores hidden shapes", () => {
    const document = createDocument();

    document.items[1] = {
      ...document.items[1],
      visible: false,
    };

    const bounds = getBounds(document, ["rect-a", "rect-c"]);

    expect(getMarqueeSelectedIds(document, expandBounds(bounds))).toEqual([
      "rect-a",
      "rect-c",
    ]);
  });

  it("supports reverse-direction marquee geometry", () => {
    const document = createDocument();

    const bounds = expandBounds(getBounds(document, ["rect-a", "rect-b"]));

    const marquee = getMarqueeRect(
      {
        x: bounds.x + bounds.width,
        y: bounds.y + bounds.height,
      },
      {
        x: bounds.x,
        y: bounds.y,
      },
    );

    expect(marquee).not.toBeNull();

    expect(getMarqueeSelectedIds(document, marquee!)).toEqual([
      "rect-a",
      "rect-b",
    ]);
  });

  it("returns empty selection for an invalid marquee", () => {
    const document = createDocument();

    expect(
      getMarqueeSelectedIds(document, {
        x: 0,
        y: 0,
        width: 0,
        height: 100,
      }),
    ).toEqual([]);
  });

  it("does not mutate the document", () => {
    const document = createDocument();
    const original = structuredClone(document);

    const bounds = getBounds(document, ["rect-a"]);

    getMarqueeSelectedIds(document, expandBounds(bounds));

    expect(document).toEqual(original);
  });

  it("includes partially intersecting shapes in crossing mode", () => {
    const document = createDocument();

    const a = getBounds(document, ["rect-a"]);
    const b = getBounds(document, ["rect-b"]);

    const left = a.x - 10;
    const right = b.x + b.width / 2;

    const marquee = {
      x: left,
      y: a.y - 10,
      width: right - left,
      height: a.height + 20,
    };

    expect(getMarqueeSelectedIds(document, marquee)).toEqual(["rect-a"]);

    expect(getMarqueeSelectedIds(document, marquee, "intersect")).toEqual([
      "rect-a",
      "rect-b",
    ]);
  });

  it("excludes non-intersecting shapes", () => {
    const document = createDocument();

    expect(
      getMarqueeSelectedIds(
        document,
        {
          x: 1100,
          y: 600,
          width: 50,
          height: 50,
        },
        "intersect",
      ),
    ).toEqual([]);
  });

  it("ignores hidden shapes in crossing mode", () => {
    const document = createDocument();

    document.items[1] = {
      ...document.items[1],
      visible: false,
    };

    const bounds = expandBounds(getBounds(document, ["rect-a", "rect-c"]));

    expect(getMarqueeSelectedIds(document, bounds, "intersect")).toEqual([
      "rect-a",
      "rect-c",
    ]);
  });
});
