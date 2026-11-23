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
  it("converts inches correctly", () => {
    expect(toDocumentUnit(1, "inch")).toBe(96);
    expect(toDocumentUnit(2.5, "inch")).toBe(240);

    expect(fromDocumentUnit(96, "inch")).toBe(1);
    expect(fromDocumentUnit(240, "inch")).toBe(2.5);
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
