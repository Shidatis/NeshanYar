import { describe, expect, it } from "vitest";

import {
  multiplyMatrices,
  rotationMatrix,
  scaleMatrix,
  translationMatrix,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { hitTestRectangle } from "./rectangle";

describe("hitTestRectangle", () => {
  const createRectangle = () => ({
    ...rectangleDefinition.create({
      id: "rectangle-1",
      center: { x: 0, y: 0 },
    }),
    size: {
      width: 100,
      height: 50,
    },
    transform: translationMatrix(0, 0),
  });

  it("detects a point inside the rectangle", () => {
    const item = createRectangle();

    expect(hitTestRectangle(item, { x: 40, y: 20 })).toBe(true);
  });

  it("rejects a point outside the rectangle", () => {
    const item = createRectangle();

    expect(hitTestRectangle(item, { x: 120, y: 20 })).toBe(false);
  });

  it("includes rectangle boundaries", () => {
    const item = createRectangle();

    expect(hitTestRectangle(item, { x: 0, y: 0 })).toBe(true);

    expect(hitTestRectangle(item, { x: 100, y: 50 })).toBe(true);
  });

  it("handles translated rectangles", () => {
    const item = {
      ...createRectangle(),
      transform: translationMatrix(200, 100),
    };

    expect(hitTestRectangle(item, { x: 250, y: 125 })).toBe(true);

    expect(hitTestRectangle(item, { x: 150, y: 125 })).toBe(false);
  });

  it("handles rotated rectangles", () => {
    const item = {
      ...createRectangle(),
      transform: multiplyMatrices(
        translationMatrix(200, 100),
        rotationMatrix(90),
      ),
    };

    // Local point (20, 10) -> Document (190, 120)
    expect(hitTestRectangle(item, { x: 190, y: 120 })).toBe(true);

    // Outside the rotated rectangle
    expect(hitTestRectangle(item, { x: 220, y: 120 })).toBe(false);
  });

  it("handles non-uniform scaling", () => {
    const item = {
      ...createRectangle(),
      transform: multiplyMatrices(
        translationMatrix(100, 100),
        scaleMatrix(2, 0.5),
      ),
    };

    expect(hitTestRectangle(item, { x: 180, y: 110 })).toBe(true);

    expect(hitTestRectangle(item, { x: 320, y: 110 })).toBe(false);
  });

  it("works independently of fill and stroke", () => {
    const item = createRectangle();

    expect(item.fill).toBeNull();
    expect(item.stroke?.color).toBe("#111");
    expect(item.stroke?.width).toBe(0.288);

    expect(hitTestRectangle(item, { x: 40, y: 20 })).toBe(true);
  });

  it("rejects invalid dimensions", () => {
    const item = {
      ...createRectangle(),
      size: { width: 0, height: 50 },
    };

    expect(hitTestRectangle(item, { x: 0, y: 20 })).toBe(false);
  });

  it("rejects non-invertible transforms", () => {
    const item = {
      ...createRectangle(),
      transform: {
        a: 1,
        b: 0,
        c: 0,
        d: 0,
        e: 0,
        f: 0,
      },
    };

    expect(() => hitTestRectangle(item, { x: 20, y: 20 })).toThrow(
      "Non-invertible matrix",
    );
  });
});
