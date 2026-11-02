import { describe, expect, it, vi } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type Point,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  rotationMatrix,
  translationMatrix,
  multiplyMatrices,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import {
  createShapeBoundsResolver,
  transformedVertexBounds,
  type ParametricVertexProviders,
} from "@/modules/dashboard/sketch/domain/transform/shapeBoundsResolver";

import { createResizeSelectionOperation } from "@/modules/dashboard/sketch/operations/resize-selection";

import { createOperationRegistry } from "@/modules/dashboard/sketch/registry";

import { applyDocumentChange } from "@/modules/dashboard/sketch/domain/documents";

// ============================================
// Fixtures
// ============================================

/**
 * Test-only vertex data.
 *
 * These vertices are explicit fixtures,
 * not production geometry generators.
 */
const triangleVertices: readonly Point[] = [
  { x: 50, y: 0 },
  { x: 100, y: 100 },
  { x: 0, y: 100 },
];

const starVertices: readonly Point[] = [
  { x: 50, y: 0 },
  { x: 62, y: 35 },
  { x: 100, y: 40 },
  { x: 70, y: 62 },
  { x: 80, y: 100 },
  { x: 50, y: 75 },
  { x: 20, y: 100 },
  { x: 30, y: 62 },
  { x: 0, y: 40 },
  { x: 38, y: 35 },
];

const providers: ParametricVertexProviders = {
  polygon: () => triangleVertices,
  star: () => starVertices,
};

const resolveBounds = createShapeBoundsResolver(providers);

function createPolygon(id: string, x = 0, y = 0): SketchItem {
  return {
    id,
    type: "polygon",
    name: "مثلث",
    visible: true,
    transform: translationMatrix(x, y),
    size: {
      width: 100,
      height: 100,
    },
    sides: 3,
    fill: "#0C9E9E",
    stroke: null,
  };
}

function createStar(id: string, x = 0, y = 0): SketchItem {
  return {
    id,
    type: "star",
    name: "ستاره",
    visible: true,
    transform: translationMatrix(x, y),
    size: {
      width: 100,
      height: 100,
    },
    points: 5,
    innerRatio: 0.5,
    fill: "#0C9E9E",
    stroke: null,
  };
}

function createDocument(): SketchDocument {
  return {
    id: "geometry-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Geometry Test",
    page: {
      width: 800,
      height: 600,
    },
    displayUnit: "mm",
    customFonts: [],
    items: [createPolygon("triangle", 10, 20), createStar("star", 150, 70)],
  };
}

// ============================================
// Vertex Bounds Tests
// ============================================

describe("Transformed Vertex Bounds", () => {
  it("calculates local triangle bounds", () => {
    const bounds = transformedVertexBounds(
      triangleVertices,
      translationMatrix(0, 0),
    );

    expect(bounds).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 100,
    });
  });

  it("handles translation", () => {
    const bounds = transformedVertexBounds(
      triangleVertices,
      translationMatrix(30, 40),
    );

    expect(bounds).toEqual({
      x: 30,
      y: 40,
      width: 100,
      height: 100,
    });
  });

  it("handles rotation", () => {
    const transform = rotationMatrix(90);

    const bounds = transformedVertexBounds(triangleVertices, transform);

    expect(bounds.x).toBeCloseTo(-100);
    expect(bounds.y).toBeCloseTo(0);
    expect(bounds.width).toBeCloseTo(100);
    expect(bounds.height).toBeCloseTo(100);
  });

  it("handles combined transforms", () => {
    const transform = multiplyMatrices(
      translationMatrix(200, 300),
      rotationMatrix(90),
    );

    const bounds = transformedVertexBounds(triangleVertices, transform);

    expect(bounds.x).toBeCloseTo(100);
    expect(bounds.y).toBeCloseTo(300);
    expect(bounds.width).toBeCloseTo(100);
    expect(bounds.height).toBeCloseTo(100);
  });

  it("rejects insufficient vertices", () => {
    expect(() =>
      transformedVertexBounds(
        [
          { x: 0, y: 0 },
          { x: 100, y: 0 },
        ],
        translationMatrix(0, 0),
      ),
    ).toThrow("At least three vertices are required");
  });

  it("rejects degenerate geometry", () => {
    expect(() =>
      transformedVertexBounds(
        [
          { x: 0, y: 0 },
          { x: 50, y: 0 },
          { x: 100, y: 0 },
        ],
        translationMatrix(0, 0),
      ),
    ).toThrow("Degenerate vertex geometry");
  });

  it("does not mutate vertex arrays", () => {
    const original = structuredClone(triangleVertices);

    transformedVertexBounds(triangleVertices, rotationMatrix(30));

    expect(triangleVertices).toEqual(original);
  });
});

// ============================================
// Resolver Tests
// ============================================

describe("Shape Bounds Resolver", () => {
  it("resolves polygon bounds", () => {
    const bounds = resolveBounds(createPolygon("A", 20, 30));

    expect(bounds).toEqual({
      x: 20,
      y: 30,
      width: 100,
      height: 100,
    });
  });

  it("resolves star bounds", () => {
    const bounds = resolveBounds(createStar("A", 40, 60));

    expect(bounds).toEqual({
      x: 40,
      y: 60,
      width: 100,
      height: 100,
    });
  });

  it("passes actual items to vertex providers", () => {
    const polygon = vi.fn(() => triangleVertices);

    const star = vi.fn(() => starVertices);

    const resolver = createShapeBoundsResolver({
      polygon,
      star,
    });

    const item = createPolygon("P");

    resolver(item);

    expect(polygon).toHaveBeenCalledWith(item);
    expect(star).not.toHaveBeenCalled();
  });

  it("rejects unsupported geometry", () => {
    const text: SketchItem = {
      id: "T",
      type: "text",
      visible: true,
      transform: translationMatrix(0, 0),
      text: "Test",
      mode: "artistic",
      fontFamily: "sans-serif",
      fontSize: 32,
      letterSpacing: 0,
      fill: "#000000",
      stroke: null,
    };

    expect(() => resolveBounds(text)).toThrow("Unsupported geometry: text");
  });

  it("calculates multi-selection bounds", () => {
    const document = createDocument();

    const bounds = getSelectionGeometryBounds(
      document,
      ["triangle", "star"],
      resolveBounds,
    );

    expect(bounds).toEqual({
      x: 10,
      y: 20,
      width: 240,
      height: 150,
    });
  });
});

// ============================================
// Resize Integration
// ============================================

describe("Polygon and Star Resize Integration", () => {
  it("resizes both objects with one transform", () => {
    const document = createDocument();

    const resize = createResizeSelectionOperation(resolveBounds);

    const registry = createOperationRegistry([resize]);

    const change = registry.buildChange(
      "resize-selection",
      {
        document,
        selectedIds: ["triangle", "star"],
      },
      {
        targetWidth: 480,
        targetHeight: 75,
        anchor: "top-left",
      },
    );

    expect(change).not.toBeNull();

    const next = applyDocumentChange(document, change!);

    const bounds = getSelectionGeometryBounds(
      next,
      ["triangle", "star"],
      resolveBounds,
    );

    expect(bounds?.width).toBeCloseTo(480);
    expect(bounds?.height).toBeCloseTo(75);

    expect(bounds?.x).toBeCloseTo(10);
    expect(bounds?.y).toBeCloseTo(20);

    // Original document stays unchanged.
    expect(document.items[0].transform.e).toBe(10);

    expect(document.items[1].transform.e).toBe(150);
  });
});
