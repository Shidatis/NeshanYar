import { describe, expect, it } from "vitest";

import {
  isValidStroke,
  isValidAppearance,
  type Stroke,
  type Appearance,
} from "./appearance";

const validStroke: Stroke = {
  color: "#0C9E9E",
  width: 2,
  join: "miter",
  miterLimit: 4,
  position: "outside",
  mode: "normal",
};

describe("Sketch Appearance", () => {
  it("accepts valid stroke", () => {
    expect(isValidStroke(validStroke)).toBe(true);
  });

  it("rejects negative stroke width", () => {
    expect(
      isValidStroke({
        ...validStroke,
        width: -2,
      }),
    ).toBe(false);
  });

  it("rejects zero stroke width", () => {
    expect(
      isValidStroke({
        ...validStroke,
        width: 0,
      }),
    ).toBe(false);
  });

  it("accepts only inside and outside", () => {
    for (const position of ["inside", "outside"] as const) {
      expect(isValidStroke({ ...validStroke, position })).toBe(true);
    }

    expect(
      isValidStroke({
        ...validStroke,
        position: "center" as Stroke["position"],
      }),
    ).toBe(false);
  });

  it("accepts fill without stroke", () => {
    const appearance: Appearance = {
      fill: "#FF0000",
      stroke: null,
    };

    expect(isValidAppearance(appearance)).toBe(true);
  });

  it("accepts no fill and valid stroke", () => {
    const appearance: Appearance = {
      fill: "none",
      stroke: validStroke,
    };

    expect(isValidAppearance(appearance)).toBe(true);
  });

  it("rejects missing fill value", () => {
    const appearance: Appearance = {
      fill: "",
      stroke: validStroke,
    };

    expect(isValidAppearance(appearance)).toBe(false);
  });

  it("rejects stroke color none", () => {
    expect(
      isValidStroke({
        ...validStroke,
        color: "none",
      }),
    ).toBe(false);
  });
});
