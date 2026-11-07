import { describe, expect, it } from "vitest";

import { calculateCornerResize } from "./cornerResize";

describe("calculateCornerResize", () => {
  const bounds = {
    x: 100,
    y: 200,
    width: 200,
    height: 100,
  };

  it.each([
    ["top-left", 0, 100, "bottom-right"],
    ["top-right", 500, 100, "bottom-left"],
    ["bottom-left", 0, 350, "top-right"],
    ["bottom-right", 500, 350, "top-left"],
  ] as const)("uses opposite anchor for %s", (handle, x, y, expectedAnchor) => {
    const result = calculateCornerResize(bounds, handle, { x, y });

    expect(result?.anchor).toBe(expectedAnchor);
    expect(result?.targetWidth).toBeGreaterThan(0);
    expect(result?.targetHeight).toBeGreaterThan(0);
  });

  it("preserves aspect ratio by default", () => {
    const result = calculateCornerResize(bounds, "bottom-right", {
      x: 500,
      y: 400,
    });

    expect(result).not.toBeNull();

    expect(result!.targetWidth / result!.targetHeight).toBeCloseTo(2);
  });

  it("supports non-uniform resizing", () => {
    const result = calculateCornerResize(
      bounds,
      "bottom-right",
      { x: 500, y: 350 },
      { lockAspectRatio: false },
    );

    expect(result).toEqual({
      targetWidth: 400,
      targetHeight: 150,
      anchor: "top-left",
    });
  });

  it("supports resizing from center", () => {
    const result = calculateCornerResize(
      bounds,
      "bottom-right",
      { x: 400, y: 350 },
      {
        fromCenter: true,
        lockAspectRatio: false,
      },
    );

    expect(result).toEqual({
      targetWidth: 400,
      targetHeight: 200,
      anchor: "center",
    });
  });

  it("supports uniform resizing from center", () => {
    const result = calculateCornerResize(
      bounds,
      "bottom-right",
      { x: 400, y: 350 },
      { fromCenter: true },
    );

    expect(result?.anchor).toBe("center");
    expect(result?.targetWidth).toBeCloseTo(400);
    expect(result?.targetHeight).toBeCloseTo(200);
  });

  it("returns null when pointer has not moved", () => {
    expect(
      calculateCornerResize(bounds, "bottom-right", { x: 300, y: 300 }),
    ).toBeNull();
  });

  it("rejects flipping across the anchor", () => {
    expect(
      calculateCornerResize(
        bounds,
        "bottom-right",
        { x: 50, y: 100 },
        { lockAspectRatio: false },
      ),
    ).toBeNull();
  });

  it("rejects invalid bounds", () => {
    expect(
      calculateCornerResize({ ...bounds, width: 0 }, "bottom-right", {
        x: 500,
        y: 400,
      }),
    ).toBeNull();
  });

  it("rejects invalid pointer coordinates", () => {
    expect(
      calculateCornerResize(bounds, "bottom-right", { x: Number.NaN, y: 400 }),
    ).toBeNull();
  });

  it("does not mutate input bounds", () => {
    const original = structuredClone(bounds);

    calculateCornerResize(bounds, "bottom-right", { x: 500, y: 400 });

    expect(bounds).toEqual(original);
  });
});
