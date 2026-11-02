import { describe, expect, it } from "vitest";

import {
  multiplyMatrices,
  transformPoint,
  translationMatrix,
  scaleMatrix,
  scaleMatrixAround,
  rotationMatrix,
  rotationMatrixAround,
  applyWorldTransform,
  invertMatrix,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";

describe("Sketch Matrix Transform", () => {
  it("keeps points unchanged with identity", () => {
    expect(transformPoint(IDENTITY_MATRIX, { x: 10, y: 20 })).toEqual({
      x: 10,
      y: 20,
    });
  });

  it("translates a point", () => {
    const matrix = translationMatrix(30, -10);

    expect(transformPoint(matrix, { x: 10, y: 20 })).toEqual({ x: 40, y: 10 });
  });

  it("scales a point", () => {
    const matrix = scaleMatrix(2, 0.5);

    expect(transformPoint(matrix, { x: 100, y: 80 })).toEqual({
      x: 200,
      y: 40,
    });
  });

  it("scales around an anchor", () => {
    const anchor = { x: 100, y: 100 };

    const matrix = scaleMatrixAround(anchor, 2, 0.5);

    expect(transformPoint(matrix, anchor)).toEqual(anchor);

    expect(transformPoint(matrix, { x: 150, y: 140 })).toEqual({
      x: 200,
      y: 120,
    });
  });

  it("rotates a point 90 degrees", () => {
    const matrix = rotationMatrix(90);

    const point = transformPoint(matrix, { x: 10, y: 0 });

    expect(point.x).toBeCloseTo(0);
    expect(point.y).toBeCloseTo(10);
  });

  it("rotates around a fixed point", () => {
    const anchor = { x: 50, y: 50 };

    const matrix = rotationMatrixAround(anchor, 90);

    const point = transformPoint(matrix, { x: 60, y: 50 });

    expect(point.x).toBeCloseTo(50);
    expect(point.y).toBeCloseTo(60);

    expect(transformPoint(matrix, anchor)).toEqual(anchor);
  });

  it("applies matrices in the correct order", () => {
    const move = translationMatrix(10, 0);
    const scale = scaleMatrix(2, 2);

    const combined = multiplyMatrices(scale, move);

    expect(transformPoint(combined, { x: 5, y: 0 })).toEqual({ x: 30, y: 0 });
  });

  it("applies world transform to an item", () => {
    const itemTransform = translationMatrix(100, 50);

    const worldScale = scaleMatrix(2, 0.5);

    const result = applyWorldTransform(itemTransform, worldScale);

    expect(transformPoint(result, { x: 0, y: 0 })).toEqual({ x: 200, y: 25 });
  });

  it("supports negative scale for flipping", () => {
    const matrix = scaleMatrix(-1, 1);

    expect(transformPoint(matrix, { x: 20, y: 10 })).toEqual({ x: -20, y: 10 });
  });

  it("rejects zero scale", () => {
    expect(() => scaleMatrix(0, 1)).toThrow("Scale cannot be zero");
  });

  it("rejects invalid values", () => {
    expect(() => translationMatrix(Number.NaN, 0)).toThrow();

    expect(() => scaleMatrix(Number.POSITIVE_INFINITY, 1)).toThrow();
  });

  it("does not mutate source matrices", () => {
    const original = translationMatrix(10, 20);
    const snapshot = { ...original };

    applyWorldTransform(original, scaleMatrix(2, 2));

    expect(original).toEqual(snapshot);
  });

  it("scales a 2000x1500 layout to 2500x1000", () => {
    const scale = scaleMatrixAround({ x: 0, y: 0 }, 2500 / 2000, 1000 / 1500);

    const bottomRight = transformPoint(scale, { x: 2000, y: 1500 });

    expect(bottomRight.x).toBeCloseTo(2500);
    expect(bottomRight.y).toBeCloseTo(1000);

    // یک نقطه داخلی نیز باید متناسب
    // با جایگاه خودش تغییر کند.
    const internalPoint = transformPoint(scale, { x: 400, y: 600 });

    expect(internalPoint.x).toBeCloseTo(500);
    expect(internalPoint.y).toBeCloseTo(400);
  });
});

describe("invertMatrix", () => {
  it("inverts translation", () => {
    const matrix = translationMatrix(100, 200);
    const inverse = invertMatrix(matrix);

    const result = transformPoint(inverse, {
      x: 150,
      y: 250,
    });

    expect(result.x).toBeCloseTo(50);
    expect(result.y).toBeCloseTo(50);
  });

  it("inverts rotation", () => {
    const matrix = rotationMatrix(90);
    const inverse = invertMatrix(matrix);

    const point = { x: 100, y: 50 };

    const transformed = transformPoint(matrix, point);

    const restored = transformPoint(inverse, transformed);

    expect(restored.x).toBeCloseTo(point.x);
    expect(restored.y).toBeCloseTo(point.y);
  });

  it("inverts non-uniform scale", () => {
    const matrix = scaleMatrix(2, 0.5);
    const inverse = invertMatrix(matrix);

    const restored = transformPoint(
      inverse,
      transformPoint(matrix, {
        x: 120,
        y: 80,
      }),
    );

    expect(restored.x).toBeCloseTo(120);
    expect(restored.y).toBeCloseTo(80);
  });

  it("inverts combined transforms", () => {
    const matrix = multiplyMatrices(
      translationMatrix(200, 150),
      multiplyMatrices(rotationMatrix(35), scaleMatrix(2, 0.5)),
    );

    const point = { x: 70, y: 40 };

    const restored = transformPoint(
      invertMatrix(matrix),
      transformPoint(matrix, point),
    );

    expect(restored.x).toBeCloseTo(point.x);
    expect(restored.y).toBeCloseTo(point.y);
  });

  it("rejects non-invertible matrices", () => {
    const matrix = {
      a: 1,
      b: 0,
      c: 0,
      d: 0,
      e: 100,
      f: 200,
    };

    expect(() => invertMatrix(matrix)).toThrow("Non-invertible matrix");
  });
});
