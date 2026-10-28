
import { describe, expect, it } from "vitest";

import {
  toDocumentUnit,
  fromDocumentUnit,
  IDENTITY_MATRIX,
} from "./primitives";

describe("Sketch Primitives", () => {
  it("should convert millimeters to pixels", () => {
    const result = toDocumentUnit(25.4, "mm");
    expect(result).toBeCloseTo(96);
  });

  it("should convert pixels to centimeters", () => {
    const result = fromDocumentUnit(96, "cm");
    expect(result).toBeCloseTo(2.54);
  });

  it("should preserve pixel values", () => {
    const result = toDocumentUnit(100, "px");
    expect(result).toBe(100);
  });

  it("should define an identity matrix", () => {
    expect(IDENTITY_MATRIX).toEqual({
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      e: 0,
      f: 0,
    });
  });
});
