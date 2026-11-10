import { describe, expect, it } from "vitest";

import {
  multiplyMatrices,
  rotationMatrix,
  scaleMatrix,
  translationMatrix,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse/definition";
import { hitTestEllipse } from "./ellipse";

describe("hitTestEllipse", () => {
  const createEllipse = () => ({
    ...ellipseDefinition.create({
      id: "ellipse-1",
      center: { x: 0, y: 0 },
    }),
    size: {
      width: 100,
      height: 60,
    },
    transform: translationMatrix(0, 0),
  });

  it("detects a point inside an ellipse", () => {
    const item = createEllipse();

    expect(hitTestEllipse(item, { x: 50, y: 30 })).toBe(true);
  });

  it("rejects a point outside an ellipse", () => {
    const item = createEllipse();

    expect(hitTestEllipse(item, { x: 95, y: 55 })).toBe(false);
  });

  it("includes points on ellipse boundaries", () => {
    const item = createEllipse();

    expect(hitTestEllipse(item, { x: 100, y: 30 })).toBe(true);

    expect(hitTestEllipse(item, { x: 50, y: 0 })).toBe(true);
  });

  it("supports circles", () => {
    const item = {
      ...createEllipse(),
      size: { width: 100, height: 100 },
    };

    expect(hitTestEllipse(item, { x: 50, y: 50 })).toBe(true);

    expect(hitTestEllipse(item, { x: 100, y: 100 })).toBe(false);
  });

  it("handles translation", () => {
    const item = {
      ...createEllipse(),
      transform: translationMatrix(200, 100),
    };

    expect(hitTestEllipse(item, { x: 250, y: 130 })).toBe(true);

    expect(hitTestEllipse(item, { x: 50, y: 30 })).toBe(false);
  });

  it("handles rotation", () => {
    const item = {
      ...createEllipse(),
      transform: multiplyMatrices(
        translationMatrix(200, 100),
        rotationMatrix(90),
      ),
    };

    // Local center (50,30) -> (170,150)
    expect(hitTestEllipse(item, { x: 170, y: 150 })).toBe(true);

    expect(hitTestEllipse(item, { x: 200, y: 230 })).toBe(false);
  });

  it("handles non-uniform scaling", () => {
    const item = {
      ...createEllipse(),
      transform: multiplyMatrices(
        translationMatrix(100, 100),
        scaleMatrix(2, 0.5),
      ),
    };

    expect(hitTestEllipse(item, { x: 200, y: 115 })).toBe(true);

    expect(hitTestEllipse(item, { x: 310, y: 115 })).toBe(false);
  });

  it("works without fill and stroke", () => {
    const item = createEllipse();

    expect(item.fill).toBeNull();
    expect(item.stroke?.color).toBe("#111");
    expect(item.stroke?.width).toBe(0.288);

    expect(hitTestEllipse(item, { x: 50, y: 30 })).toBe(true);
  });

  it("rejects invalid dimensions and points", () => {
    const item = createEllipse();

    expect(
      hitTestEllipse(
        { ...item, size: { width: 0, height: 60 } },
        { x: 50, y: 30 },
      ),
    ).toBe(false);

    expect(hitTestEllipse(item, { x: Number.NaN, y: 30 })).toBe(false);
  });

  it("rejects non-invertible matrices", () => {
    const item = {
      ...createEllipse(),
      transform: {
        a: 1,
        b: 0,
        c: 0,
        d: 0,
        e: 0,
        f: 0,
      },
    };

    expect(() => hitTestEllipse(item, { x: 50, y: 30 })).toThrow(
      "Non-invertible matrix",
    );
  });
});
