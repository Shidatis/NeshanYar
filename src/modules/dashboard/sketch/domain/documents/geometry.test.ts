
import { describe, expect, it } from "vitest";

import {
  isValidViewBox,
  isValidPathGeometry,
  type PathGeometry,
} from "./geometry";

describe("Sketch Geometry", () => {
  it("accepts a valid ViewBox", () => {
    expect(
      isValidViewBox({
        x: 0,
        y: 0,
        width: 300,
        height: 200,
      })
    ).toBe(true);
  });

  it("accepts negative ViewBox origins", () => {
    expect(
      isValidViewBox({
        x: -50,
        y: -20,
        width: 100,
        height: 80,
      })
    ).toBe(true);
  });

  it("rejects zero width", () => {
    expect(
      isValidViewBox({
        x: 0,
        y: 0,
        width: 0,
        height: 100,
      })
    ).toBe(false);
  });

  it("rejects invalid numeric values", () => {
    expect(
      isValidViewBox({
        x: Number.NaN,
        y: 0,
        width: 100,
        height: 100,
      })
    ).toBe(false);
  });

  it("accepts a compound path", () => {
    const geometry: PathGeometry = {
      d: `
        M0 0 H100 V100 H0 Z
        M25 25 H75 V75 H25 Z
      `,
      viewBox: {
        x: 0,
        y: 0,
        width: 100,
        height: 100,
      },
      fillRule: "evenodd",
    };

    expect(isValidPathGeometry(geometry)).toBe(true);
  });

  it("rejects an empty path", () => {
    const geometry: PathGeometry = {
      d: " ",
      viewBox: {
        x: 0,
        y: 0,
        width: 100,
        height: 100,
      },
      fillRule: "nonzero",
    };

    expect(isValidPathGeometry(geometry)).toBe(false);
  });
});
