import { vi } from "vitest";
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import type { TextItem } from "@/modules/dashboard/sketch/domain/text/textMetrics";
import {
  resolveSketchVisualBounds,
  setTextGlyphVisualBounds,
} from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import { measureDesignNextTextLine } from "@/modules/dashboard/sketch/commands/convert-to-curves/designNextTextLayout";
import SketchTextGraphic from "./SketchTextGraphic";
import {
  getTextGlyphPreview,
  textGlyphKey,
  textGlyphVectorItem,
  textGlyphVisualBounds,
} from "./textGlyphPreview";

/**
 * Stage 5 (t171u option B): the canvas paints text with the DesignNext glyph
 * layout (the Convert to Curves geometry) and measures it with DesignNext
 * measureTextSync. Browser parity is verified in the harness; here: the
 * non-browser fallback, the cache key and the bounds hook.
 */
const text = (over: Partial<TextItem> = {}): TextItem =>
  ({
    id: "T", type: "text", name: "T", visible: true, parentId: null,
    text: "سلام Hello ۱۲۳", mode: "artistic", frame: null, fontFamily: "Vazir",
    fontSize: 48, letterSpacing: 0, charFills: null, fill: "#111111", stroke: null,
    transform: { a: 1, b: 0, c: 0, d: 1, e: 10, f: 20 }, ...over,
  }) as TextItem;

afterEach(() => setTextGlyphVisualBounds(null));

describe("Stage 5: DesignNext text layout on the canvas", () => {
  it("outside the browser there is no glyph layout: SVG <text> stays the provisional rendering", () => {
    expect(getTextGlyphPreview(text())).toBeNull();
    expect(measureDesignNextTextLine({ text: "abc", fontFamily: "Vazir", fontSize: 24, letterSpacing: 0 })).toBeNull();
    expect(textGlyphVisualBounds(text(), { zoom: 1 })).toBeNull();
    expect(renderToStaticMarkup(<SketchTextGraphic item={text()} />)).toContain("<text");
  });

  it("the glyph cache key is the layout input only (never transform or stroke)", () => {
    const base = textGlyphKey(text());
    expect(textGlyphKey(text({ transform: { a: 2, b: 0, c: 0, d: 0.5, e: 0, f: 0 } }))).toBe(base);
    expect(textGlyphKey(text({ stroke: { color: "#f00", width: 3, join: "miter", miterLimit: 4, position: "outside", mode: "normal" } }))).toBe(base);
    for (const over of [{ text: "x" }, { fontFamily: "Samim" }, { fontSize: 30 }, { letterSpacing: 2 }, { fill: "#ff0000" }, { charFills: ["#f00"] },
      { mode: "paragraph", frame: { width: 100, height: 50 } }] as Partial<TextItem>[])
      expect(textGlyphKey(text(over))).not.toBe(base);
  });

  it("the painted vector keeps the text's transform, fill and stroke (Inside / Outside / Hairline unchanged)", () => {
    const stroke = { color: "#f00", width: 3, join: "round", miterLimit: 4, position: "inside", mode: "normal" } as const;
    const item = text({ stroke });
    const vector = textGlyphVectorItem(item, { vectorPaths: [{ d: "M0 0L10 0L10 10Z", fill: null }], geometryPaths: ["M0 0L10 0L10 10Z"], clipFrame: null, viewBox: { x: 0, y: 0, width: 10, height: 10 }, markup: "<svg/>" });
    expect(vector).toMatchObject({ id: "T", type: "svg", transform: item.transform, fill: "#111111", stroke });
  });

  it("text VisualBounds come from the glyph geometry when installed, else the previous measurement", () => {
    const fallback = resolveSketchVisualBounds(text(), { zoom: 1 });
    setTextGlyphVisualBounds(() => ({ x: 1, y: 2, width: 3, height: 4 }));
    expect(resolveSketchVisualBounds(text(), { zoom: 1 })).toEqual({ x: 1, y: 2, width: 3, height: 4 });
    setTextGlyphVisualBounds(() => null);
    expect(resolveSketchVisualBounds(text(), { zoom: 1 })).toEqual(fallback);
  });
});

// These geometry tests use a font whose coverage has already been checked.
vi.mock("@/modules/dashboard/sketch/workspace/canvas/render/useFontCoverage", () => ({ useFontCoverage: () => ({ status: "ready", missing: [] }) }));
