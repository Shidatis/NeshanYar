import { describe, expect, it } from "vitest";

import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";

import { getStarVertices } from "@/modules/dashboard/sketch/domain/shapes";

import {
  multiplyMatrices,
  rotationMatrix,
  scaleMatrix,
  transformPoint,
  translationMatrix,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { hitTestStar } from "@/modules/dashboard/sketch/domain/hitTesting/star";

describe("hitTestStar", () => {
  const createStar = () =>
    starDefinition.create({
      id: "star-1",
      center: { x: 50, y: 50 },
    });

  it("detects a point inside the star", () => {
    const item = createStar();

    expect(hitTestStar(item, { x: 50, y: 50 })).toBe(true);
  });

  it("rejects a point in a concave notch", () => {
    const item = createStar();
    const vertices = getStarVertices(item);

    // Midpoint of two adjacent outer tips.
    // This lies inside the AABB but outside
    // the star's actual filled geometry.
    const localPoint = {
      x: (vertices[0].x + vertices[2].x) / 2,
      y: (vertices[0].y + vertices[2].y) / 2,
    };

    const worldPoint = transformPoint(item.transform, localPoint);

    expect(hitTestStar(item, worldPoint)).toBe(false);
  });

  it("rejects a point outside the star", () => {
    const item = createStar();

    expect(hitTestStar(item, { x: 150, y: 150 })).toBe(false);
  });

  it("includes outer and inner vertices", () => {
    const item = createStar();
    const vertices = getStarVertices(item);

    for (const index of [0, 1, 2]) {
      const point = transformPoint(item.transform, vertices[index]);

      expect(hitTestStar(item, point)).toBe(true);
    }
  });

  it("includes points on star edges", () => {
    const item = createStar();
    const vertices = getStarVertices(item);

    const midpoint = {
      x: (vertices[0].x + vertices[1].x) / 2,
      y: (vertices[0].y + vertices[1].y) / 2,
    };

    const point = transformPoint(item.transform, midpoint);

    expect(hitTestStar(item, point)).toBe(true);
  });

  it("handles translation", () => {
    const item = {
      ...createStar(),
      transform: translationMatrix(200, 100),
    };

    expect(hitTestStar(item, { x: 250, y: 150 })).toBe(true);

    expect(hitTestStar(item, { x: 50, y: 50 })).toBe(false);
  });

  it("handles rotation", () => {
    const item = {
      ...createStar(),
      transform: multiplyMatrices(
        translationMatrix(200, 100),
        rotationMatrix(45),
      ),
    };

    const point = transformPoint(item.transform, { x: 50, y: 50 });

    expect(hitTestStar(item, point)).toBe(true);
  });

  it("handles non-uniform scaling", () => {
    const item = {
      ...createStar(),
      transform: multiplyMatrices(
        translationMatrix(100, 100),
        scaleMatrix(2, 0.5),
      ),
    };

    const point = transformPoint(item.transform, { x: 50, y: 50 });

    expect(hitTestStar(item, point)).toBe(true);
  });

  it("works without fill or stroke", () => {
    const item = createStar();

    expect(item.fill).toBeNull();
    expect(item.stroke?.color).toBe("#111");
    expect(item.stroke?.width).toBe(0.288);

    expect(hitTestStar(item, { x: 50, y: 50 })).toBe(true);
  });

  it("preserves legacy innerRatio values", () => {
    const current = createStar();

    const legacy = {
      ...current,
      innerRatio: 0.5,
    };

    expect(current.innerRatio).toBe(0.382);
    expect(legacy.innerRatio).toBe(0.5);

    expect(getStarVertices(legacy)).not.toEqual(getStarVertices(current));

    expect(hitTestStar(legacy, { x: 50, y: 50 })).toBe(true);
  });

  it("rejects invalid pointer coordinates", () => {
    const item = createStar();

    expect(
      hitTestStar(item, {
        x: Number.NaN,
        y: 50,
      }),
    ).toBe(false);

    expect(
      hitTestStar(item, {
        x: Infinity,
        y: 50,
      }),
    ).toBe(false);
  });

  it("rejects non-invertible transforms", () => {
    const item = {
      ...createStar(),
      transform: {
        a: 1,
        b: 0,
        c: 0,
        d: 0,
        e: 0,
        f: 0,
      },
    };

    expect(() => hitTestStar(item, { x: 50, y: 50 })).toThrow(
      "Non-invertible matrix",
    );
  });
});
