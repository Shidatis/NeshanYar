import { describe, expect, it } from "vitest";

import type { SketchDocument, SketchItem } from "../../domain/documents";
import { toDesignNextBoxes } from "./designNextAdapter";

/**
 * C-4-F-2: DesignNext converts a canvas-px stroke width into element user
 * units with the box scale box.width / viewBox.width. The adapter must expose
 * the item's local x-axis scale that way while keeping the net matrix equal
 * to item.transform, so export stroke widths do not scale with the object.
 */
type M = { a: number; b: number; c: number; d: number; e: number; f: number };

function documentWith(transform: M): SketchDocument {
  const item = {
    id: "r",
    type: "rectangle",
    visible: true,
    transform,
    size: { width: 100, height: 60 },
    fill: "#ff0000",
    stroke: {
      color: "#0000ff",
      width: 4,
      join: "miter",
      miterLimit: 4,
      position: "outside",
      mode: "normal",
    },
  } as SketchItem;
  return {
    id: "d",
    schemaVersion: 1,
    name: "t",
    page: { width: 793.7, height: 1122.5 },
    displayUnit: "mm",
    items: [item],
    customFonts: [],
  } as SketchDocument;
}

function innerMatrix(markup: string): M {
  const m = /<g transform="matrix\(([^)]*)\)">/.exec(markup);
  if (!m) throw new Error("no inner matrix");
  const [a, b, c, d, e, f] = m[1].split(/\s+/).map(Number);
  return { a, b, c, d, e, f };
}

function netMatrix(transform: M) {
  const [box] = toDesignNextBoxes(documentWith(transform)).boxes;
  const inner = innerMatrix(box.svgMarkupOriginal);
  const k = box.width / box.viewBox.width;
  return {
    box,
    net: {
      a: inner.a * k,
      b: inner.b * k,
      c: inner.c * k,
      d: inner.d * k,
      e: inner.e * k,
      f: inner.f * k,
    },
  };
}

const cases: Record<string, M> = {
  identity: { a: 1, b: 0, c: 0, d: 1, e: 100, f: 100 },
  uniform: { a: 2, b: 0, c: 0, d: 2, e: 100, f: 100 },
  stretchX: { a: 2, b: 0, c: 0, d: 1, e: 100, f: 100 },
  stretchY: { a: 1, b: 0, c: 0, d: 2, e: 100, f: 100 },
  rotateScale: {
    a: 3 * Math.cos(0.5),
    b: 3 * Math.sin(0.5),
    c: -3 * Math.sin(0.5),
    d: 3 * Math.cos(0.5),
    e: 40,
    f: 70,
  },
  flipH: { a: -1.5, b: 0, c: 0, d: 1.5, e: 300, f: 100 },
};

describe("C-4-F-2 designNextAdapter box scale", () => {
  for (const [name, t] of Object.entries(cases)) {
    it(`${name}: net matrix equals item.transform`, () => {
      const { net } = netMatrix(t);
      for (const key of ["a", "b", "c", "d", "e", "f"] as const) {
        expect(net[key]).toBeCloseTo(t[key], 9);
      }
    });

    it(`${name}: box scale is the local x-axis scale (DesignNext width / viewBox.width)`, () => {
      const { box } = netMatrix(t);
      const expected = Math.hypot(t.a, t.b);
      expect(box.width).toBeCloseTo(expected, 12);
      expect(box.height).toBeCloseTo(expected, 12);
      expect(box.viewBox).toEqual({ x: 0, y: 0, width: 1, height: 1 });
      expect(box.preserveAspectRatio).toBe("none");
      expect(box.rotation).toBe(0);
    });
  }

  it("stroke width stays in document px (not pre-scaled)", () => {
    const { box } = netMatrix(cases.uniform);
    expect(box.strokeWidth).toBe(4);
    expect(box.strokePosition).toBe("outside");
    expect(box.strokeOverride).toBe(true);
  });

  it("degenerate x-axis falls back to scale 1", () => {
    const t = { a: 0, b: 0, c: 0, d: 1, e: 5, f: 6 };
    const { box, net } = netMatrix(t);
    expect(box.width).toBe(1);
    expect(net).toEqual(t);
  });
});
