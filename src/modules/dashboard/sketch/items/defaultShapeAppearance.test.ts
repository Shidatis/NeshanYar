import { describe, expect, it } from "vitest";

import {
  isValidAppearance,
  isValidStroke,
} from "../domain/documents/appearance";

import { createDefaultShapeAppearance } from "./defaultShapeAppearance";

describe("Default Shape Appearance", () => {
  it("creates a shape without fill", () => {
    const appearance = createDefaultShapeAppearance();

    expect(appearance.fill).toBeNull();
  });

  it("creates a thin black outline", () => {
    const appearance = createDefaultShapeAppearance();

    expect(appearance.stroke).not.toBeNull();
    expect(appearance.stroke?.color).toBe("#111");
    expect(appearance.stroke?.width).toBe(0.288);
  });

  it("centers the outline on the path", () => {
    const appearance = createDefaultShapeAppearance();

    expect(appearance.stroke?.position).toBe("center");
    expect(appearance.stroke?.join).toBe("miter");
    expect(appearance.stroke?.miterLimit).toBe(4);
  });

  it("does not scale outline width with object", () => {
    const appearance = createDefaultShapeAppearance();

    expect(appearance.stroke?.scaleWithObject).toBe(false);
  });

  it("creates a valid appearance", () => {
    const appearance = createDefaultShapeAppearance();

    expect(isValidAppearance(appearance)).toBe(true);

    expect(isValidStroke(appearance.stroke!)).toBe(true);
  });

  it("creates independent stroke objects", () => {
    const first = createDefaultShapeAppearance();
    const second = createDefaultShapeAppearance();

    expect(first.stroke).not.toBe(second.stroke);
  });

  it("still accepts shapes without any outline", () => {
    expect(
      isValidAppearance({
        fill: null,
        stroke: null,
      }),
    ).toBe(true);
  });
});
