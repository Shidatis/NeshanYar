import { describe, expect, it } from "vitest";
import { getHandleDocumentSize } from "./handleScreenGeometry";

describe("getHandleDocumentSize", () => {
  it("keeps size at 100% scale", () => {
    expect(getHandleDocumentSize(8, 1)).toBe(8);
  });

  it("compensates for zoom out", () => {
    expect(getHandleDocumentSize(8, 0.5)).toBe(16);
  });

  it("compensates for zoom in", () => {
    expect(getHandleDocumentSize(8, 2)).toBe(4);
  });

  it("supports fractional scale", () => {
    expect(getHandleDocumentSize(12, 1.5)).toBe(8);
  });

  it("handles invalid scales safely", () => {
    expect(getHandleDocumentSize(8, 0)).toBe(8);
    expect(getHandleDocumentSize(8, NaN)).toBe(8);
    expect(getHandleDocumentSize(8, Infinity)).toBe(8);
  });

  it("rejects invalid pixel sizes", () => {
    expect(getHandleDocumentSize(-8, 1)).toBe(0);
    expect(getHandleDocumentSize(NaN, 1)).toBe(0);
  });
});
