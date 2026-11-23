import { describe, expect, it } from "vitest";

import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type Matrix2D,
  type Point,
  type PolygonItem,
  type Rect,
  type SketchDocument,
  type StarItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  boundsFromPoints,
  createShapeBoundsResolver,
  getSelectionGeometryBounds,
  multiplyMatrices,
  rotationMatrix,
  scaleMatrix,
  transformPoint,
  transformedRectangleBounds,
  transformedVertexBounds,
  translationMatrix,
} from "@/modules/dashboard/sketch/domain/transform";

import {
  DESIGNNEXT_START_ANGLE,
  DESIGNNEXT_STAR_INNER_RATIO,
  fittedRegularPolygonVertices,
  getPolygonVertices,
  getStarVertices,
  parametricVertexProviders,
  verticesToClosedPath,
} from "@/modules/dashboard/sketch/domain/shapes";

import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon";
import { starDefinition } from "@/modules/dashboard/sketch/items/star";
import { createResizeSelectionOperation } from "@/modules/dashboard/sketch/operations/resize-selection";
import { createOperationRegistry } from "@/modules/dashboard/sketch/registry";

// ============================================
// Fixtures
// ============================================

function polygon(
  sides: number,
  width = 100,
  height = 100,
  transform: Matrix2D = IDENTITY_MATRIX,
): PolygonItem {
  return {
    id: `polygon-${sides}`,
    type: "polygon",
    name: "polygon",
    visible: true,
    transform: { ...transform },
    size: { width, height },
    sides,
    fill: "#0C9E9E",
    stroke: null,
  };
}

function star(
  width = 100,
  height = 100,
  innerRatio = DESIGNNEXT_STAR_INNER_RATIO,
  transform: Matrix2D = IDENTITY_MATRIX,
  points = 5,
): StarItem {
  return {
    id: "star",
    type: "star",
    name: "star",
    visible: true,
    transform: { ...transform },
    size: { width, height },
    points,
    innerRatio,
    fill: "#0C9E9E",
    stroke: null,
  };
}

const resolveBounds = createShapeBoundsResolver(parametricVertexProviders);

/** Reads every vertex back from an "M x,y L x,y ... Z" path. */
function parsePath(d: string): Point[] {
  return Array.from(d.matchAll(/[ML](-?[\d.e+-]+),(-?[\d.e+-]+)/g)).map(
    (m) => ({ x: Number(m[1]), y: Number(m[2]) }),
  );
}

function expectPointClose(actual: Point, expected: Point, digits = 9): void {
  expect(actual.x).toBeCloseTo(expected.x, digits);
  expect(actual.y).toBeCloseTo(expected.y, digits);
}

function expectRectClose(actual: Rect, expected: Rect, digits = 9): void {
  expect(actual.x).toBeCloseTo(expected.x, digits);
  expect(actual.y).toBeCloseTo(expected.y, digits);
  expect(actual.width).toBeCloseTo(expected.width, digits);
  expect(actual.height).toBeCloseTo(expected.height, digits);
}

const COS18 = Math.cos(Math.PI / 10);
const SIN18 = Math.sin(Math.PI / 10);
const COS36 = Math.cos(Math.PI / 5);
const COS54 = Math.cos((3 * Math.PI) / 10);

// ============================================
// Triangle & Pentagon dimensions
// ============================================

describe("getPolygonVertices — triangle (sides = 3)", () => {
  it("fills the item box: apex top-centre, base on the bottom edge", () => {
    const v = getPolygonVertices(polygon(3, 180, 120));

    expect(v).toHaveLength(3);
    expectPointClose(v[0], { x: 90, y: 0 });
    expectPointClose(v[1], { x: 180, y: 120 });
    expectPointClose(v[2], { x: 0, y: 120 });
  });

  it("local AABB is exactly [0,width] × [0,height]", () => {
    const b = boundsFromPoints(getPolygonVertices(polygon(3, 150, 200)));

    expect(b).toEqual({ x: 0, y: 0, width: 150, height: 200 });
  });
});

describe("getPolygonVertices — pentagon (sides = 5)", () => {
  it("places vertices like DesignNext (top vertex, clockwise on screen)", () => {
    const w = 190;
    const h = 170;
    const bw = 2 * COS18;
    const bh = 1 + COS36;
    const v = getPolygonVertices(polygon(5, w, h));

    expect(v).toHaveLength(5);
    expectPointClose(v[0], { x: w / 2, y: 0 });
    expectPointClose(v[1], { x: w, y: ((1 - SIN18) / bh) * h });
    expectPointClose(v[2], { x: ((COS54 + COS18) / bw) * w, y: h });
    expectPointClose(v[3], { x: ((COS18 - COS54) / bw) * w, y: h });
    expectPointClose(v[4], { x: 0, y: ((1 - SIN18) / bh) * h });
  });

  it("local AABB is exactly [0,width] × [0,height]", () => {
    const b = boundsFromPoints(getPolygonVertices(polygon(5, 100, 100)));

    expect(b).toEqual({ x: 0, y: 0, width: 100, height: 100 });
  });

  it("is mirror-symmetric about the vertical centre line", () => {
    const w = 120;
    const v = getPolygonVertices(polygon(5, w, 80));

    expect(v[1].x + v[4].x).toBeCloseTo(w, 9);
    expect(v[2].x + v[3].x).toBeCloseTo(w, 9);
    expect(v[1].y).toBeCloseTo(v[4].y, 9);
  });
});

// ============================================
// Star
// ============================================

describe("getStarVertices — five-point star", () => {
  it("has 5 outer + 5 inner vertices, outer first", () => {
    const v = getStarVertices(star());

    expect(v).toHaveLength(10);
  });

  it("outer vertices coincide with the pentagon fitted to the same box", () => {
    const w = 160;
    const h = 140;
    const s = getStarVertices(star(w, h));
    const p = getPolygonVertices(polygon(5, w, h));

    for (let i = 0; i < 5; i++) {
      expectPointClose(s[i * 2], p[i]);
    }
  });

  it("inner vertices sit on the inner ratio before fitting", () => {
    const w = 100;
    const h = 100;
    const r = DESIGNNEXT_STAR_INNER_RATIO;
    const bh = 1 + COS36;
    const s = getStarVertices(star(w, h, r));

    // inner vertex i = 5 is straight below the centre (angle +90°)
    expectPointClose(s[5], { x: w / 2, y: ((1 + r) / bh) * h });

    // every inner vertex is strictly inside the box
    for (let i = 1; i < 10; i += 2) {
      expect(s[i].x).toBeGreaterThan(0);
      expect(s[i].x).toBeLessThan(w);
      expect(s[i].y).toBeGreaterThan(0);
      expect(s[i].y).toBeLessThan(h);
    }
  });

  it("uses item.innerRatio as the source of truth (stored 0.5 stays 0.5)", () => {
    const a = getStarVertices(star(100, 100, 0.382));
    const b = getStarVertices(star(100, 100, 0.5));

    expect(a[5].y).not.toBeCloseTo(b[5].y, 3);
    expectPointClose(a[0], b[0]);
  });

  it("local AABB is exactly [0,width] × [0,height] (outer points define it)", () => {
    const b = boundsFromPoints(getStarVertices(star(190, 190)));

    expect(b).toEqual({ x: 0, y: 0, width: 190, height: 190 });
  });
});

// ============================================
// Bounds after transforms
// ============================================

describe("Bounds through createShapeBoundsResolver", () => {
  it("identity bounds equal the item box", () => {
    expect(resolveBounds(polygon(3, 80, 60))).toEqual({
      x: 0,
      y: 0,
      width: 80,
      height: 60,
    });
    expect(resolveBounds(star(80, 60))).toEqual({
      x: 0,
      y: 0,
      width: 80,
      height: 60,
    });
  });

  it("rotation: bounds follow the real vertices, not the rotated box", () => {
    const transform = multiplyMatrices(
      translationMatrix(300, 200),
      rotationMatrix(30),
    );
    const item = polygon(3, 100, 100, transform);
    const bounds = resolveBounds(item);

    const manual = boundsFromPoints(
      getPolygonVertices(item).map((p) => transformPoint(transform, p)),
    );
    expectRectClose(bounds, manual);

    // Rotated triangle is strictly tighter than its rotated item box.
    const box = transformedRectangleBounds(item.size, transform);
    expect(bounds.width).toBeLessThan(box.width);
    expect(bounds.width * bounds.height).toBeLessThan(box.width * box.height);
  });

  it("rotation by 90° of a pentagon swaps the extents", () => {
    const item = polygon(5, 120, 80, rotationMatrix(90));
    const bounds = resolveBounds(item);

    expect(bounds.width).toBeCloseTo(80, 9);
    expect(bounds.height).toBeCloseTo(120, 9);
  });

  it("rotated star matches manual vertex transform", () => {
    const transform = multiplyMatrices(
      translationMatrix(-40, 15),
      rotationMatrix(-17),
    );
    const item = star(150, 110, 0.5, transform);

    expectRectClose(
      resolveBounds(item),
      boundsFromPoints(
        getStarVertices(item).map((p) => transformPoint(transform, p)),
      ),
    );
  });

  it("non-uniform scale (incl. flip) scales the local box exactly", () => {
    const transform = multiplyMatrices(
      translationMatrix(10, 20),
      scaleMatrix(2.5, -0.4),
    );

    expectRectClose(resolveBounds(polygon(5, 100, 100, transform)), {
      x: 10,
      y: 20 - 40,
      width: 250,
      height: 40,
    });
    expectRectClose(resolveBounds(star(100, 100, 0.382, transform)), {
      x: 10,
      y: 20 - 40,
      width: 250,
      height: 40,
    });
  });

  it("non-uniform scale followed by rotation (skewed result)", () => {
    const transform = multiplyMatrices(rotationMatrix(45), scaleMatrix(3, 1));
    const item = star(100, 100, 0.382, transform);

    expectRectClose(
      transformedVertexBounds(getStarVertices(item), transform),
      resolveBounds(item),
    );
  });

  it("resize-selection with real geometry reaches the target size", () => {
    const document: SketchDocument = {
      id: "s28",
      schemaVersion: SKETCH_SCHEMA_VERSION,
      name: "s28",
      page: { width: 800, height: 600 },
      displayUnit: "mm",
      customFonts: [],
      items: [
        {
          ...polygon(
            3,
            100,
            100,
            multiplyMatrices(translationMatrix(10, 20), rotationMatrix(25)),
          ),
          id: "tri",
        },
        { ...star(120, 90, 0.5, translationMatrix(200, 50)), id: "star" },
      ],
    };

    const registry = createOperationRegistry([
      createResizeSelectionOperation(resolveBounds),
    ]);

    const before = getSelectionGeometryBounds(
      document,
      ["tri", "star"],
      resolveBounds,
    )!;

    const change = registry.buildChange(
      "resize-selection",
      { document, selectedIds: ["tri", "star"] },
      { targetWidth: 480, targetHeight: 75, anchor: "bottom-right" },
    );
    const next = applyDocumentChange(document, change!);
    const after = getSelectionGeometryBounds(
      next,
      ["tri", "star"],
      resolveBounds,
    )!;

    expect(after.width).toBeCloseTo(480, 6);
    expect(after.height).toBeCloseTo(75, 6);
    expect(after.x + after.width).toBeCloseTo(before.x + before.width, 6);
    expect(after.y + after.height).toBeCloseTo(before.y + before.height, 6);
  });
});

// ============================================
// SVG path ↔ bounds consistency
// ============================================

describe("SVG path and bounds come from the same geometry", () => {
  const items = [
    polygon(
      3,
      137.3,
      59.1,
      multiplyMatrices(translationMatrix(5, 7), rotationMatrix(33)),
    ),
    polygon(
      5,
      91,
      240,
      multiplyMatrices(scaleMatrix(-1.5, 0.75), rotationMatrix(-12)),
    ),
    star(
      77.7,
      140,
      0.382,
      multiplyMatrices(translationMatrix(-3, 9), rotationMatrix(71)),
    ),
    star(300, 40, 0.5, scaleMatrix(0.3, 4)),
  ] as const;

  it.each(items.map((item, i) => [i, item] as const))(
    "case %i: path vertices == generator vertices, and transformed bounds match",
    (_i, item) => {
      const vertices =
        item.type === "polygon"
          ? getPolygonVertices(item)
          : getStarVertices(item);
      const d = verticesToClosedPath(vertices);
      const fromPath = parsePath(d);

      expect(fromPath).toEqual(vertices.map((p) => ({ x: p.x, y: p.y })));
      expect(d.match(/M/g)).toHaveLength(1);
      expect(d.endsWith(" Z")).toBe(true);

      expect(
        boundsFromPoints(
          fromPath.map((p) => transformPoint(item.transform, p)),
        ),
      ).toEqual(resolveBounds(item));
    },
  );
});

// ============================================
// Validation
// ============================================

describe("Invalid and degenerate input", () => {
  it("rejects invalid polygon sides", () => {
    for (const sides of [0, 1, 2, 3.5, -5, NaN, Infinity]) {
      expect(() => getPolygonVertices(polygon(sides))).toThrow(
        "Polygon must have at least 3 sides",
      );
    }
  });

  it("rejects degenerate or invalid size", () => {
    for (const [w, h] of [
      [0, 100],
      [100, 0],
      [-1, 10],
      [NaN, 10],
      [10, Infinity],
    ]) {
      expect(() => getPolygonVertices(polygon(3, w, h))).toThrow();
      expect(() => getStarVertices(star(w, h))).toThrow();
    }
    expect(() =>
      getPolygonVertices({
        ...polygon(3),
        size: undefined,
      } as unknown as PolygonItem),
    ).toThrow("Invalid geometry size");
  });

  it("rejects invalid star points and innerRatio", () => {
    for (const points of [2, 4.5, NaN]) {
      expect(() =>
        getStarVertices(star(100, 100, 0.4, IDENTITY_MATRIX, points)),
      ).toThrow("Star must have at least 3 points");
    }
    for (const r of [0, -0.1, 1, 1.5, NaN, Infinity]) {
      expect(() => getStarVertices(star(100, 100, r))).toThrow(
        "Star innerRatio must be between 0 and 1",
      );
    }
  });

  it("rejects the wrong item type", () => {
    expect(() => getPolygonVertices(star() as unknown as PolygonItem)).toThrow(
      "Expected polygon item",
    );
    expect(() => getStarVertices(polygon(5) as unknown as StarItem)).toThrow(
      "Expected star item",
    );
  });

  it("bounds resolver still rejects a degenerate transform", () => {
    const flat: Matrix2D = { a: 1, b: 0, c: 0, d: 0, e: 0, f: 0 };

    expect(() => resolveBounds(polygon(5, 100, 100, flat))).toThrow(
      "Degenerate vertex geometry",
    );
  });
});

// ============================================
// Immutability
// ============================================

describe("No input mutation", () => {
  function deepFreeze<T>(value: T): T {
    if (value && typeof value === "object") {
      Object.values(value).forEach(deepFreeze);
      Object.freeze(value);
    }
    return value;
  }

  it("does not mutate polygon or star items (frozen input works)", () => {
    const p = polygon(5, 123, 45, rotationMatrix(10));
    const s = star(67, 89, 0.5, scaleMatrix(2, 3));
    const pBefore = structuredClone(p);
    const sBefore = structuredClone(s);

    deepFreeze(p);
    deepFreeze(s);

    getPolygonVertices(p);
    getStarVertices(s);
    resolveBounds(p);
    resolveBounds(s);

    expect(p).toEqual(pBefore);
    expect(s).toEqual(sBefore);
  });

  it("returns frozen output that callers cannot corrupt", () => {
    const v = getPolygonVertices(polygon(3));

    expect(Object.isFrozen(v)).toBe(true);
    expect(Object.isFrozen(v[0])).toBe(true);
  });

  it("is deterministic", () => {
    expect(getStarVertices(star(99, 77))).toEqual(
      getStarVertices(star(99, 77)),
    );
  });
});

// ============================================
// Compatibility with existing Sketch item factories
// ============================================

describe("Existing Sketch item factories", () => {
  const ctx = { id: "x", center: { x: 400, y: 300 } };

  it("triangle and pentagon tools' items produce geometry", () => {
    const tri = createPolygonItem(ctx as never, 3);
    const pen = createPolygonItem(ctx as never, 5);

    expect(getPolygonVertices(tri)).toHaveLength(3);
    expect(getPolygonVertices(pen)).toHaveLength(5);
    expect(resolveBounds(pen)).toEqual({
      x: 350,
      y: 250,
      width: 100,
      height: 100,
    });
  });

  it("star definition item produces geometry", () => {
    const item = starDefinition.create(ctx as never) as StarItem;

    expect(getStarVertices(item)).toHaveLength(10);
    expect(item.innerRatio).toBe(DESIGNNEXT_STAR_INNER_RATIO);
    // Default Sketch star == DesignNext star tool geometry for the same box.
    expect(getStarVertices(item)).toEqual(
      fittedRegularPolygonVertices(
        item.size.width,
        item.size.height,
        5,
        DESIGNNEXT_START_ANGLE,
        DESIGNNEXT_STAR_INNER_RATIO,
      ),
    );
    expect(resolveBounds(item)).toEqual({
      x: 350,
      y: 250,
      width: 100,
      height: 100,
    });
  });
});
