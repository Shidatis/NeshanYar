import { describe, expect, it } from "vitest";

import {
  strokeWidthToDisplay,
  strokeWidthToDocument,
  formatStrokeWidth,
} from "./strokeWidthUnits";

describe("Stroke width unit conversion", () => {
  it("converts 0.1 mm to document pixels", () => {
    const px = strokeWidthToDocument(0.1, "mm");

    expect(px).not.toBeNull();
    expect(px!).toBeCloseTo(0.3779527559, 8);
  });

  it("round-trips all display units", () => {
    for (const unit of ["mm", "cm", "inch"] as const) {
      const px = strokeWidthToDocument(0.1, unit);

      expect(px).not.toBeNull();
      expect(strokeWidthToDisplay(px!, unit)).toBeCloseTo(0.1, 10);
    }
  });

  it("rejects invalid widths", () => {
    expect(strokeWidthToDocument(0, "mm")).toBeNull();
    expect(strokeWidthToDocument(-1, "mm")).toBeNull();
    expect(strokeWidthToDocument(NaN, "mm")).toBeNull();
    expect(strokeWidthToDocument(Infinity, "mm")).toBeNull();
  });

  it("formats values without excessive decimals", () => {
    const px = strokeWidthToDocument(0.1, "mm")!;

    expect(formatStrokeWidth(px, "mm")).toBe("0.1");
  });

  it("does not lose precision across conversions", () => {
    const original = 2.3456789;

    const display = strokeWidthToDisplay(original, "mm");
    const restored = strokeWidthToDocument(display, "mm");

    expect(restored).toBeCloseTo(original, 10);
  });
});
