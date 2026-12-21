import { describe, expect, it } from "vitest";

import {
  getMarqueeRect,
  isRectFullyInside,
  isRectIntersecting,
} from "./marqueeGeometry";

describe("Marquee Geometry", () => {
  it("creates a rectangle from two points", () => {
    expect(getMarqueeRect({ x: 100, y: 100 }, { x: 300, y: 250 })).toEqual({
      x: 100,
      y: 100,
      width: 200,
      height: 150,
    });
  });

  it("supports dragging in reverse direction", () => {
    expect(getMarqueeRect({ x: 300, y: 250 }, { x: 100, y: 100 })).toEqual({
      x: 100,
      y: 100,
      width: 200,
      height: 150,
    });
  });

  it("rejects zero-size selections", () => {
    expect(getMarqueeRect({ x: 100, y: 100 }, { x: 100, y: 100 })).toBeNull();
  });

  it("rejects invalid pointer coordinates", () => {
    expect(getMarqueeRect({ x: NaN, y: 100 }, { x: 300, y: 250 })).toBeNull();
  });

  const marquee = {
    x: 100,
    y: 100,
    width: 300,
    height: 200,
  };

  it("includes an object fully inside", () => {
    expect(
      isRectFullyInside(marquee, {
        x: 150,
        y: 150,
        width: 80,
        height: 50,
      }),
    ).toBe(true);
  });

  it("excludes a partially overlapping object", () => {
    expect(
      isRectFullyInside(marquee, {
        x: 350,
        y: 150,
        width: 100,
        height: 50,
      }),
    ).toBe(false);
  });

  it("accepts an object matching the exact boundary", () => {
    expect(
      isRectFullyInside(marquee, {
        ...marquee,
      }),
    ).toBe(true);
  });

  it("does not modify input rectangles", () => {
    const target = {
      x: 150,
      y: 150,
      width: 80,
      height: 50,
    };

    const original = { ...target };

    isRectFullyInside(marquee, target);

    expect(target).toEqual(original);
  });

  describe("Marquee Intersection", () => {
    const marquee = {
      x: 100,
      y: 100,
      width: 200,
      height: 150,
    };

    it("detects partial overlap", () => {
      expect(
        isRectIntersecting(marquee, {
          x: 250,
          y: 150,
          width: 100,
          height: 50,
        }),
      ).toBe(true);
    });

    it("detects fully enclosed objects", () => {
      expect(
        isRectIntersecting(marquee, {
          x: 150,
          y: 150,
          width: 50,
          height: 50,
        }),
      ).toBe(true);
    });

    it("detects an object containing the marquee", () => {
      expect(
        isRectIntersecting(marquee, {
          x: 0,
          y: 0,
          width: 500,
          height: 500,
        }),
      ).toBe(true);
    });

    it("excludes disjoint objects", () => {
      expect(
        isRectIntersecting(marquee, {
          x: 400,
          y: 400,
          width: 50,
          height: 50,
        }),
      ).toBe(false);
    });

    it("includes touching edges", () => {
      expect(
        isRectIntersecting(marquee, {
          x: 300,
          y: 150,
          width: 50,
          height: 50,
        }),
      ).toBe(true);
    });

    it("includes touching corners", () => {
      expect(
        isRectIntersecting(marquee, {
          x: 300,
          y: 250,
          width: 50,
          height: 50,
        }),
      ).toBe(true);
    });

    it("rejects invalid rectangles", () => {
      expect(
        isRectIntersecting(marquee, {
          x: NaN,
          y: 100,
          width: 50,
          height: 50,
        }),
      ).toBe(false);

      expect(
        isRectIntersecting(marquee, {
          x: 150,
          y: 150,
          width: 0,
          height: 50,
        }),
      ).toBe(false);
    });

    it("does not mutate input rectangles", () => {
      const target = {
        x: 250,
        y: 150,
        width: 100,
        height: 50,
      };

      const original = { ...target };

      isRectIntersecting(marquee, target);

      expect(target).toEqual(original);
    });
  });
});
