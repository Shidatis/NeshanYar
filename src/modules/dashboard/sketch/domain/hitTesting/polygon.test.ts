import { describe, expect, it } from "vitest";

import {
  multiplyMatrices,
  rotationMatrix,
  scaleMatrix,
  transformPoint,
  translationMatrix,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { getPolygonVertices } from "@/modules/dashboard/sketch/domain/shapes";

import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon/definition";

import {
  hitTestPolygon,
  isPointInClosedPolygon,
} from "@/modules/dashboard/sketch/domain/hitTesting/polygon";

describe("hitTestPolygon", () => {
  const createTriangle = () =>
    createPolygonItem(
      {
        id: "triangle-1",
        center: { x: 50, y: 50 },
      },
      3,
    );

  const createPentagon = () =>
    createPolygonItem(
      {
        id: "pentagon-1",
        center: { x: 50, y: 50 },
      },
      5,
    );

  it("detects a point inside triangle", () => {
    expect(hitTestPolygon(createTriangle(), { x: 50, y: 50 })).toBe(true);
  });

  it("rejects a point outside triangle", () => {
    expect(hitTestPolygon(createTriangle(), { x: 0, y: 0 })).toBe(false);
  });

  it("detects a point inside pentagon", () => {
    expect(hitTestPolygon(createPentagon(), { x: 50, y: 50 })).toBe(true);
  });

  it("rejects points outside pentagon", () => {
    expect(hitTestPolygon(createPentagon(), { x: 150, y: 150 })).toBe(false);
  });

  it("includes polygon vertices", () => {
    const item = createTriangle();

    const vertices = getPolygonVertices(item);

    const firstVertex = transformPoint(item.transform, vertices[0]);

    expect(hitTestPolygon(item, firstVertex)).toBe(true);
  });

  it("includes points on polygon edges", () => {
    const item = createTriangle();

    const vertices = getPolygonVertices(item);

    const midpoint = {
      x: (vertices[0].x + vertices[1].x) / 2,
      y: (vertices[0].y + vertices[1].y) / 2,
    };

    const worldPoint = transformPoint(item.transform, midpoint);

    expect(hitTestPolygon(item, worldPoint)).toBe(true);
  });

  it("handles translation", () => {
    const item = {
      ...createTriangle(),
      transform: translationMatrix(200, 100),
    };

    expect(hitTestPolygon(item, { x: 250, y: 150 })).toBe(true);

    expect(hitTestPolygon(item, { x: 50, y: 50 })).toBe(false);
  });

  it("handles rotation", () => {
    const item = {
      ...createTriangle(),
      transform: multiplyMatrices(
        translationMatrix(200, 100),
        rotationMatrix(45),
      ),
    };

    const inside = transformPoint(item.transform, { x: 50, y: 50 });

    expect(hitTestPolygon(item, inside)).toBe(true);
  });

  it("handles non-uniform scaling", () => {
    const item = {
      ...createPentagon(),
      transform: multiplyMatrices(
        translationMatrix(100, 100),
        scaleMatrix(2, 0.5),
      ),
    };

    const inside = transformPoint(item.transform, { x: 50, y: 50 });

    expect(hitTestPolygon(item, inside)).toBe(true);
  });

  it("works without fill and stroke", () => {
    const item = createTriangle();

    expect(item.fill).toBeNull();
    expect(item.stroke?.color).toBe("#111");
    expect(item.stroke?.width).toBe(0.288);

    expect(hitTestPolygon(item, { x: 50, y: 50 })).toBe(true);
  });

  it("rejects invalid points", () => {
    expect(hitTestPolygon(createTriangle(), { x: Number.NaN, y: 50 })).toBe(
      false,
    );
  });

  it("rejects non-invertible transforms", () => {
    const item = {
      ...createTriangle(),
      transform: {
        a: 1,
        b: 0,
        c: 0,
        d: 0,
        e: 0,
        f: 0,
      },
    };

    expect(() => hitTestPolygon(item, { x: 50, y: 50 })).toThrow(
      "Non-invertible matrix",
    );
  });
});

describe("isPointInClosedPolygon", () => {
  it("supports concave geometry", () => {
    const vertices = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 50, y: 50 },
      { x: 0, y: 100 },
    ];

    expect(isPointInClosedPolygon(vertices, { x: 50, y: 25 })).toBe(true);

    expect(isPointInClosedPolygon(vertices, { x: 50, y: 90 })).toBe(false);
  });
});
