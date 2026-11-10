import { describe, expect, it } from "vitest";

import { calculateSideResize } from "./sideResize";

describe("Side Resize", () => {
  const bounds = {
    x: 100,
    y: 200,
    width: 200,
    height: 100,
  };

  it.each([
    ["left", { x: 50, y: 250 }, 250, 100, "middle-right"],
    ["right", { x: 350, y: 250 }, 250, 100, "middle-left"],
    ["top", { x: 200, y: 175 }, 200, 125, "bottom-center"],
    ["bottom", { x: 200, y: 350 }, 200, 150, "top-center"],
  ] as const)(
    "resizes from %s with opposite anchor",
    (handle, pointer, width, height, anchor) => {
      expect(calculateSideResize(bounds, handle, pointer)).toEqual({
        targetWidth: width,
        targetHeight: height,
        anchor,
      });
    },
  );

  it("ignores movement on the perpendicular axis", () => {
    expect(calculateSideResize(bounds, "right", { x: 350, y: 999 })).toEqual(
      calculateSideResize(bounds, "right", { x: 350, y: 250 }),
    );
  });

  it("supports Shift resizing from center", () => {
    expect(
      calculateSideResize(
        bounds,
        "right",
        { x: 350, y: 250 },
        { fromCenter: true },
      ),
    ).toEqual({
      targetWidth: 300,
      targetHeight: 100,
      anchor: "center",
    });
  });

  it("supports Alt aspect ratio locking", () => {
    expect(
      calculateSideResize(
        bounds,
        "right",
        { x: 350, y: 250 },
        { lockAspectRatio: true },
      ),
    ).toEqual({
      targetWidth: 250,
      targetHeight: 125,
      anchor: "middle-left",
    });
  });

  it("supports Shift and Alt together", () => {
    expect(
      calculateSideResize(
        bounds,
        "bottom",
        { x: 200, y: 325 },
        {
          fromCenter: true,
          lockAspectRatio: true,
        },
      ),
    ).toEqual({
      targetWidth: 300,
      targetHeight: 150,
      anchor: "center",
    });
  });

  it("returns null when size has not changed", () => {
    expect(calculateSideResize(bounds, "right", { x: 300, y: 500 })).toBeNull();
  });

  it("rejects flipping across the anchor", () => {
    expect(calculateSideResize(bounds, "right", { x: 50, y: 250 })).toBeNull();
  });

  it("rejects invalid bounds", () => {
    expect(
      calculateSideResize({ ...bounds, width: 0 }, "right", { x: 350, y: 250 }),
    ).toBeNull();
  });

  it("rejects invalid pointer coordinates", () => {
    expect(calculateSideResize(bounds, "right", { x: NaN, y: 250 })).toBeNull();
  });

  it("does not mutate input bounds", () => {
    const original = { ...bounds };

    calculateSideResize(bounds, "right", { x: 350, y: 250 });

    expect(bounds).toEqual(original);
  });
});
