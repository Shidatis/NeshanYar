import { describe, expect, it } from "vitest";

import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  rotationMatrix,
  translationMatrix,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import {
  boundsFromPoints,
  transformedRectangleBounds,
  transformedEllipseBounds,
  unionBounds,
  getSelectionGeometryBounds,
  type GeometryBoundsResolver,
} from "@/modules/dashboard/sketch/domain/transform/bounds";

function rectangle(id: string, x: number, y: number): SketchItem {
  return {
    id,
    type: "rectangle",
    visible: true,
    transform: translationMatrix(x, y),
    size: { width: 100, height: 50 },
    fill: "#0C9E9E",
    stroke: null,
  };
}

function createDocument(): SketchDocument {
  return {
    id: "test-doc",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Bounds Test",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [rectangle("A", 0, 0), rectangle("B", 150, 100)],
  };
}

const resolveBounds: GeometryBoundsResolver = (item) => {
  if (item.type === "rectangle") {
    return transformedRectangleBounds(item.size, item.transform);
  }

  if (item.type === "ellipse") {
    return transformedEllipseBounds(item.size, item.transform);
  }

  throw new Error(`Unsupported geometry: ${item.type}`);
};

describe("Sketch Geometry Bounds", () => {
  it("calculates bounds from points", () => {
    expect(
      boundsFromPoints([
        { x: -10, y: 20 },
        { x: 40, y: 70 },
        { x: 5, y: -5 },
      ]),
    ).toEqual({
      x: -10,
      y: -5,
      width: 50,
      height: 75,
    });
  });

  it("calculates translated rectangle bounds", () => {
    expect(
      transformedRectangleBounds(
        { width: 100, height: 50 },
        translationMatrix(30, 40),
      ),
    ).toEqual({
      x: 30,
      y: 40,
      width: 100,
      height: 50,
    });
  });

  it("handles rotated rectangles", () => {
    const bounds = transformedRectangleBounds(
      { width: 100, height: 50 },
      rotationMatrix(90),
    );

    expect(bounds.x).toBeCloseTo(-50);
    expect(bounds.y).toBeCloseTo(0);
    expect(bounds.width).toBeCloseTo(50);
    expect(bounds.height).toBeCloseTo(100);
  });

  it("calculates ellipse bounds", () => {
    const bounds = transformedEllipseBounds(
      { width: 80, height: 40 },
      IDENTITY_MATRIX,
    );

    expect(bounds).toEqual({
      x: 0,
      y: 0,
      width: 80,
      height: 40,
    });
  });

  it("handles rotated ellipses exactly", () => {
    const bounds = transformedEllipseBounds(
      { width: 80, height: 40 },
      rotationMatrix(90),
    );

    expect(bounds.x).toBeCloseTo(-40);
    expect(bounds.y).toBeCloseTo(0);
    expect(bounds.width).toBeCloseTo(40);
    expect(bounds.height).toBeCloseTo(80);
  });

  it("unions multiple bounds", () => {
    expect(
      unionBounds([
        { x: 0, y: 0, width: 100, height: 50 },
        { x: 150, y: 100, width: 100, height: 50 },
      ]),
    ).toEqual({
      x: 0,
      y: 0,
      width: 250,
      height: 150,
    });
  });

  it("returns null for empty bounds", () => {
    expect(unionBounds([])).toBeNull();
  });

  it("calculates multi-selection bounds", () => {
    const bounds = getSelectionGeometryBounds(
      createDocument(),
      ["A", "B"],
      resolveBounds,
    );

    expect(bounds).toEqual({
      x: 0,
      y: 0,
      width: 250,
      height: 150,
    });
  });

  it("handles a single selected item", () => {
    const bounds = getSelectionGeometryBounds(
      createDocument(),
      ["B"],
      resolveBounds,
    );

    expect(bounds).toEqual({
      x: 150,
      y: 100,
      width: 100,
      height: 50,
    });
  });

  it("rejects missing selected IDs", () => {
    expect(() =>
      getSelectionGeometryBounds(
        createDocument(),
        ["A", "missing"],
        resolveBounds,
      ),
    ).toThrow("Selected item not found");
  });

  it("rejects invalid geometry", () => {
    expect(() =>
      transformedRectangleBounds({ width: -100, height: 50 }, IDENTITY_MATRIX),
    ).toThrow("Invalid geometry size");
  });

  it("rejects unsupported item geometry", () => {
    const document = createDocument();

    const unsupported: SketchItem = {
      id: "C",
      type: "star",
      visible: true,
      transform: { ...IDENTITY_MATRIX },
      size: { width: 100, height: 100 },
      points: 5,
      innerRatio: 0.5,
      fill: "#0C9E9E",
      stroke: null,
    };

    document.items.push(unsupported);

    expect(() =>
      getSelectionGeometryBounds(document, ["C"], resolveBounds),
    ).toThrow("Unsupported geometry");
  });

  it("does not mutate document items", () => {
    const document = createDocument();
    const before = structuredClone(document);

    getSelectionGeometryBounds(document, ["A", "B"], resolveBounds);

    expect(document).toEqual(before);
  });
});
