import { describe, expect, it } from "vitest";

import { calculateRotation } from "./rotationGeometry";

describe("Rotation Geometry", () => {
  const bounds = {
    x: 100,
    y: 100,
    width: 100,
    height: 100,
  };

  it("calculates clockwise rotation", () => {
    expect(
      calculateRotation(bounds, { x: 200, y: 150 }, { x: 150, y: 200 }),
    ).toEqual({
      center: { x: 150, y: 150 },
      angleDegrees: 90,
    });
  });

  it("calculates counterclockwise rotation", () => {
    expect(
      calculateRotation(bounds, { x: 200, y: 150 }, { x: 150, y: 100 }),
    ).toEqual({
      center: { x: 150, y: 150 },
      angleDegrees: -90,
    });
  });

  it("uses the bounding box center", () => {
    const result = calculateRotation(
      { x: 20, y: 40, width: 200, height: 80 },
      { x: 220, y: 80 },
      { x: 120, y: 120 },
    );

    expect(result?.center).toEqual({
      x: 120,
      y: 80,
    });
  });

  it("handles angles crossing the -180/180 boundary", () => {
    const radius = 50;

    const at = (degrees: number) => ({
      x: 150 + radius * Math.cos((degrees * Math.PI) / 180),
      y: 150 + radius * Math.sin((degrees * Math.PI) / 180),
    });

    const result = calculateRotation(bounds, at(179), at(-179));

    expect(result?.angleDegrees).toBeCloseTo(2);
  });

  it("returns null without movement", () => {
    expect(
      calculateRotation(bounds, { x: 200, y: 150 }, { x: 200, y: 150 }),
    ).toBeNull();
  });

  it("rejects invalid bounds", () => {
    expect(
      calculateRotation(
        { ...bounds, width: 0 },
        { x: 200, y: 150 },
        { x: 150, y: 200 },
      ),
    ).toBeNull();
  });

  it("rejects a pointer at the rotation center", () => {
    expect(
      calculateRotation(bounds, { x: 150, y: 150 }, { x: 200, y: 150 }),
    ).toBeNull();
  });

  it("rejects invalid pointer coordinates", () => {
    expect(
      calculateRotation(bounds, { x: NaN, y: 150 }, { x: 150, y: 200 }),
    ).toBeNull();
  });

  it("does not mutate its inputs", () => {
    const start = { x: 200, y: 150 };
    const current = { x: 150, y: 200 };

    const original = {
      bounds: { ...bounds },
      start: { ...start },
      current: { ...current },
    };

    calculateRotation(bounds, start, current);

    expect({ bounds, start, current }).toEqual(original);
  });
});
