import { describe, expect, it, vi } from "vitest";
import { IDENTITY_MATRIX, type TextItem } from "../../../domain/documents";
import { createTextPaintBoundsMeasurer } from "./textPaintBounds";

function fixture() {
  const canvas = { width: 0, height: 0, getContext: () => ctx };
  const ctx = {
    measureText: () => ({
      actualBoundingBoxLeft: 100,
      actualBoundingBoxRight: 0,
      actualBoundingBoxAscent: 20,
      actualBoundingBoxDescent: 5,
    }),
    setTransform: vi.fn(),
    strokeText: vi.fn(),
    fillText: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    getImageData: vi.fn(() => {
      const data = new Uint8ClampedArray(canvas.width * canvas.height * 4);
      // Deterministic paint. These tests assert cache work and affine mapping;
      // real glyph accuracy is verified separately in the browser.
      for (let y = 2; y < canvas.height - 2; y++) {
        for (let x = 3; x < canvas.width - 3; x++)
          data[(y * canvas.width + x) * 4 + 3] = 255;
      }
      return { data };
    }),
  };
  const doc = { createElement: () => canvas } as unknown as Document;
  const item: TextItem = {
    id: "t",
    type: "text",
    visible: true,
    text: "YOKOSO",
    mode: "artistic",
    fontFamily: "Arial",
    fontSize: 30,
    letterSpacing: 0,
    fill: "black",
    transform: { ...IDENTITY_MATRIX },
    stroke: {
      color: "purple",
      width: 5,
      join: "miter",
      miterLimit: 4,
      position: "outside",
      mode: "normal",
    },
  };
  return { item, ctx, measure: createTextPaintBoundsMeasurer(doc) };
}

describe("text paint measurement cache", () => {
  it("does not expand inside stroke paint beyond the glyph silhouette", () => {
    const { item, ctx, measure } = fixture();
    measure({ ...item, stroke: { ...item.stroke, position: "inside" } }, { zoom: 1 });
    expect(ctx.strokeText).not.toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalled();
  });

  it("measures outside stroke paint envelope", () => {
    const { item, ctx, measure } = fixture();
    measure(item, { zoom: 1 });
    expect(ctx.strokeText).toHaveBeenCalled();
  });
  it("does no pixel readbacks for movement or changes to identity/color", () => {
    const { item, ctx, measure } = fixture();
    const initial = measure(item, { zoom: 1 });
    for (let i = 0; i < 60; i++) {
      const bounds = measure(
        {
          ...item,
          id: `copy-${i}`,
          name: `name-${i}`,
          fill: "red",
          stroke: { ...item.stroke, color: "blue" },
          transform: { ...item.transform, e: i * 3, f: -i * 2 },
        },
        { zoom: 1 },
      );
      expect(bounds).toEqual({
        ...initial,
        x: initial.x + i * 3,
        y: initial.y - i * 2,
      });
    }
    expect(ctx.getImageData).toHaveBeenCalledTimes(1);
  });
  it("reuses oriented paint throughout an axis resize, including rotated text", () => {
    const { item, ctx, measure } = fixture();
    // C-4-F stretch: an outside Normal stroke now scales with the text like the
    // DesignNext canvas / export (re-measured per scale, see
    // strokeScale.c4fstretch.test.tsx); glyph-silhouette paint is still reused.
    item.stroke.position = "inside";
    item.transform = { ...IDENTITY_MATRIX, a: 0.8, b: 0.6, c: -0.6, d: 0.8 };
    const initial = measure(item, { zoom: 2 });
    for (let i = 0; i < 40; i++) {
      const sx = 1.1 + i * 0.01,
        sy = 1.05 + i * 0.005;
      const bounds = measure(
        {
          ...item,
          transform: {
            a: 0.8 * sx,
            c: -0.6 * sx,
            b: 0.6 * sy,
            d: 0.8 * sy,
            e: 0,
            f: 0,
          },
        },
        { zoom: 1 },
      );
      expect(bounds.x).toBeCloseTo(initial.x * sx);
      expect(bounds.y).toBeCloseTo(initial.y * sy);
      expect(bounds.width).toBeCloseTo(initial.width * sx);
      expect(bounds.height).toBeCloseTo(initial.height * sy);
    }
    expect(ctx.getImageData).toHaveBeenCalledTimes(1);
  });
  it("keeps hairline thickness in world units while reusing scaled glyph paint", () => {
    const { item, ctx, measure } = fixture();
    item.stroke.mode = "hairline";
    const before = measure(item, { zoom: 2 });
    const after = measure(
      { ...item, transform: { ...IDENTITY_MATRIX, a: 2, d: 2 } },
      { zoom: 1 },
    );
    expect(after.width).toBeCloseTo(before.width * 2);
    expect(after.height).toBeCloseTo(before.height * 2);
    expect(ctx.getImageData).toHaveBeenCalledTimes(1);
  });
  it("invalidates for text, font size, stroke width, direction and font reload", () => {
    const { item, ctx, measure } = fixture();
    measure(item, { zoom: 1 });
    measure({ ...item, text: "NEW" }, { zoom: 1 });
    measure({ ...item, fontSize: 40 }, { zoom: 1 });
    measure({ ...item, stroke: { ...item.stroke, width: 10 } }, { zoom: 1 });
    measure({ ...item, transform: { ...IDENTITY_MATRIX, a: -1 } }, { zoom: 1 });
    measure.clear();
    measure(item, { zoom: 1 });
    expect(ctx.getImageData).toHaveBeenCalledTimes(6);
  });
  it("rejects nonfinite transforms before taking the cached path", () => {
    const { item, measure } = fixture();
    measure(item, { zoom: 1 });
    expect(() =>
      measure(
        { ...item, transform: { ...item.transform, e: Infinity } },
        { zoom: 1 },
      ),
    ).toThrow();
  });
});
