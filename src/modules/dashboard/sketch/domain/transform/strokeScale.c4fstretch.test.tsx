import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import {
  IDENTITY_MATRIX,
  type EditableVectorItem,
  type SketchItem,
  type Stroke,
} from "../documents";
import { hitTestOutsideStroke } from "../hitTesting/stroke";
import { scaleMatrix } from "./matrix";
import { resolveSketchVisualBounds } from "./sketchVisualBoundsResolver";
import { designNextStrokeScale, localStrokeWidth } from "./strokeScale";
import SketchAlignedShape from "../../workspace/canvas/render/SketchAlignedShape";
import SketchVectorGraphic from "../../workspace/canvas/render/SketchVectorGraphic";
import SketchTextGraphic from "../../workspace/canvas/render/SketchTextGraphic";
import { createTextPaintBoundsMeasurer } from "../../workspace/canvas/render/textPaintBounds";
import { vi } from "vitest";

/**
 * C-4-F stretch fix: the Sketch canvas paints a Normal stroke exactly like the
 * DesignNext canvas / SVG export (width / hypot(a, b) in local units, scaled by
 * the transform). Hairline stays a display-only CSS-pixel line.
 */
const normal = (position: Stroke["position"], width = 4): Stroke => ({
  color: "#f00",
  width,
  join: "miter",
  miterLimit: 4,
  position,
  mode: "normal",
});
const hairline: Stroke = { ...normal("outside", 0.288), mode: "hairline" };

function rect(stroke: Stroke, transform = scaleMatrix(3, 1)) {
  return {
    id: "r",
    type: "rectangle",
    visible: true,
    fill: "#fff",
    stroke,
    size: { width: 100, height: 60 },
    transform,
  } as Extract<SketchItem, { type: "rectangle" }>;
}

describe("C-4-F stretch: DesignNext stroke scale", () => {
  it("uses the x-axis scale hypot(a, b), like the export adapter box width", () => {
    expect(designNextStrokeScale(scaleMatrix(3, 1))).toBe(3);
    expect(designNextStrokeScale({ a: 0, b: 2, c: -1, d: 0, e: 5, f: 5 })).toBe(2);
    expect(designNextStrokeScale({ ...IDENTITY_MATRIX, a: 0, b: 0 })).toBe(1);
    expect(localStrokeWidth(4, scaleMatrix(2, 0.5))).toBe(2);
  });
});

describe("C-4-F stretch: canvas renderers", () => {
  it("paints a stretched Normal shape stroke in local units, without non-scaling-stroke", () => {
    for (const position of ["outside", "inside"] as const) {
      const html = renderToStaticMarkup(
        <SketchAlignedShape item={rect(normal(position))} zoom={2} />,
      );
      // 2 x (4 / 3): the masked / clipped half is the visible width.
      expect(html).toContain(`stroke-width="${(2 * 4) / 3}"`);
      expect(html).not.toContain("non-scaling-stroke");
    }
  });

  it("keeps Hairline a display-only CSS pixel", () => {
    const html = renderToStaticMarkup(
      <SketchAlignedShape item={rect(hairline)} zoom={2} />,
    );
    expect(html).toContain('stroke-width="2"');
    expect(html).toContain("non-scaling-stroke");
  });

  it("paints converted / editable vector strokes the same way", () => {
    const item: EditableVectorItem = {
      id: "v",
      type: "svg",
      visible: true,
      transform: scaleMatrix(2, 0.5),
      markup: "<svg/>",
      viewBox: { x: 0, y: 0, width: 10, height: 10 },
      fill: "#000",
      stroke: normal("outside", 3),
      vectorPaths: [{ d: "M0 0H10V10H0Z", fill: null }],
    };
    const html = renderToStaticMarkup(<SketchVectorGraphic item={item} />);
    expect(html).toContain('stroke-width="3"');
    expect(html).not.toContain("non-scaling-stroke");
  });

  it("paints text strokes in local units too", () => {
    const html = renderToStaticMarkup(
      <SketchTextGraphic
        item={{
          id: "t",
          type: "text",
          visible: true,
          text: "سلام",
          mode: "artistic",
          fontFamily: "Vazir",
          fontSize: 24,
          letterSpacing: 0,
          fill: "#000",
          stroke: normal("outside", 6),
          transform: scaleMatrix(4, 1),
        }}
      />,
    );
    expect(html).toContain('stroke-width="3"');
    expect(html).not.toContain("non-scaling-stroke");
  });
});

describe("C-4-F stretch: visual bounds and hit testing follow the painted stroke", () => {
  it("expands a stretched outside rectangle per axis (x: w, y: w * sy / sx)", () => {
    const bounds = resolveSketchVisualBounds(rect(normal("outside")), { zoom: 1 });
    expect(bounds.x).toBeCloseTo(-4, 9);
    expect(bounds.y).toBeCloseTo(-4 / 3, 9);
    expect(bounds.width).toBeCloseTo(308, 9);
    expect(bounds.height).toBeCloseTo(60 + 8 / 3, 9);
  });

  it("adds nothing for inside and keeps hairlines in world pixels", () => {
    expect(resolveSketchVisualBounds(rect(normal("inside")), { zoom: 1 })).toEqual({
      x: 0,
      y: 0,
      width: 300,
      height: 60,
    });
    const hair = resolveSketchVisualBounds(rect(hairline), { zoom: 2 });
    expect(hair.x).toBeCloseTo(-0.5, 9);
    expect(hair.y).toBeCloseTo(-0.5, 9);
  });

  it("expands stretched ellipses analytically", () => {
    const bounds = resolveSketchVisualBounds(
      { ...rect(normal("outside")), type: "ellipse" } as SketchItem,
      { zoom: 1 },
    );
    expect(bounds.x).toBeCloseTo(-4, 9);
    expect(bounds.y).toBeCloseTo(-4 / 3, 9);
  });

  it("hits the thin stretched edge only within its painted thickness", () => {
    const item = rect(normal("outside"));
    expect(hitTestOutsideStroke(item, { x: 150, y: -1 })).toBe(true);
    expect(hitTestOutsideStroke(item, { x: 150, y: -2 })).toBe(false);
    expect(hitTestOutsideStroke(item, { x: -3.5, y: 30 })).toBe(true);
    expect(hitTestOutsideStroke(item, { x: -4.5, y: 30 })).toBe(false);
  });
});

describe("C-4-F stretch: measured text paint uses the local stroke width", () => {
  it("strokes the glyphs with 2 x width / hypot(a, b) for an outside Normal stroke", () => {
    const canvas = { width: 0, height: 0, getContext: () => ctx };
    const ctx: Record<string, unknown> = {
      measureText: () => ({ actualBoundingBoxLeft: 50, actualBoundingBoxRight: 0, actualBoundingBoxAscent: 20, actualBoundingBoxDescent: 5 }),
      setTransform: vi.fn(),
      strokeText: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      rect: vi.fn(),
      clip: vi.fn(),
      getImageData: vi.fn(() => ({ data: new Uint8ClampedArray(canvas.width * canvas.height * 4) })),
    };
    const measure = createTextPaintBoundsMeasurer({ createElement: () => canvas } as unknown as Document);
    measure(
      {
        id: "t",
        type: "text",
        visible: true,
        text: "AB",
        mode: "artistic",
        fontFamily: "Arial",
        fontSize: 30,
        letterSpacing: 0,
        fill: "#000",
        stroke: normal("outside", 5),
        transform: scaleMatrix(4, 1),
      },
      { zoom: 1 },
    );
    expect(ctx.strokeText).toHaveBeenCalled();
    expect(ctx.lineWidth).toBe(2.5);
  });
});

// These geometry tests use a font whose coverage has already been checked.
vi.mock("@/modules/dashboard/sketch/workspace/canvas/render/useFontCoverage", () => ({ useFontCoverage: () => ({ status: "ready", missing: [] }) }));
