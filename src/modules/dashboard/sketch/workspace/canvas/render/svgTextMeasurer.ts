/**
 * Real browser text measurer for Sketch Artistic text (Stage 40-B).
 *
 * Measures each line with an offscreen SVG <text> that uses the SAME font
 * attributes as the canvas renderer, via getComputedTextLength(). No fake
 * bounding boxes: hit test, geometry bounds, selection overlay and marquee
 * all use these widths (domain/text/textMetrics).
 *
 * Installed once on the client when SketchCanvas is imported. Font loading
 * clears the cache and notifies subscribers so bounds are recomputed.
 */

import {
  measureDesignNextTextLine,
  onDesignNextTextFontReady,
} from "@/modules/dashboard/sketch/commands/convert-to-curves/designNextTextLayout";
import { setTextGlyphVisualBounds } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import { textGlyphVisualBounds } from "./textGlyphPreview";
import {
  notifyTextMetricsChanged,
  resolveTextFontFamilyCss,
  setTextLineMeasurer,
  setTextVerticalMeasurer,
  type TextLineMeasurer,
  type TextMeasureRequest,
  type TextVerticalMeasurer,
  type TextVerticalMetrics,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

import { createTextPaintBoundsMeasurer } from "./textPaintBounds";
import { setTextPaintBoundsMeasurer } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import { setTextStrokeHitTester } from "@/modules/dashboard/sketch/domain/hitTesting/text";

import { createTextStrokeHitTester } from "./textStrokeHitTest";

const SVG_NS = "http://www.w3.org/2000/svg";

export function createSvgTextMeasurer(doc: Document): TextLineMeasurer {
  let host: SVGSVGElement | null = null;
  let node: SVGTextElement | null = null;
  const cache = new Map<string, number>();

  const ensureNode = (): SVGTextElement | null => {
    if (node && host?.isConnected) return node;
    if (!doc.body) return null;

    host = doc.createElementNS(SVG_NS, "svg") as SVGSVGElement;
    host.setAttribute("aria-hidden", "true");
    host.setAttribute("data-sketch-text-measurer", "");
    host.setAttribute("width", "0");
    host.setAttribute("height", "0");
    host.style.position = "absolute";
    host.style.left = "-10000px";
    host.style.top = "-10000px";
    host.style.overflow = "hidden";
    host.style.pointerEvents = "none";
    host.style.visibility = "hidden";

    node = doc.createElementNS(SVG_NS, "text") as SVGTextElement;
    node.setAttribute("xml:space", "preserve");
    node.setAttribute("text-rendering", "geometricPrecision");
    node.style.whiteSpace = "pre";
    host.appendChild(node);
    doc.body.appendChild(host);
    return node;
  };

  const measure: TextLineMeasurer & { clear?: () => void } = (
    request: TextMeasureRequest,
  ) => {
    const key = `${request.fontFamily}\u0000${request.fontSize}\u0000${request.letterSpacing}\u0000${request.text}`;
    const cached = cache.get(key);
    if (cached !== undefined) return cached;

    const text = ensureNode();
    if (!text) return 0;

    // Same CSS family string as the renderer and the editor.
    text.setAttribute(
      "font-family",
      resolveTextFontFamilyCss(request.fontFamily),
    );
    text.setAttribute("font-size", String(request.fontSize));
    text.setAttribute("letter-spacing", String(request.letterSpacing));
    text.textContent = request.text;

    const width = text.getComputedTextLength();
    const result = Number.isFinite(width) && width > 0 ? width : 0;

    if (cache.size > 2000) cache.clear();
    cache.set(key, result);
    return result;
  };

  measure.clear = () => cache.clear();
  return measure;
}

/**
 * Stage 40-E: real vertical metrics of the font the browser renders.
 * fontBoundingBoxAscent / Descent are the font's content-area metrics that
 * CSS line layout (the inline textarea) also uses; actualBoundingBox* are
 * the ink extents of the text. A font that is not loaded yet is requested
 * (document.fonts.load) and the metrics are refreshed once it arrives.
 */
export function createCanvasVerticalMeasurer(
  doc: Document,
  onFontLoaded: () => void,
): TextVerticalMeasurer & { clear: () => void } {
  let context: CanvasRenderingContext2D | null | undefined;
  const cache = new Map<string, TextVerticalMetrics | null>();
  const requested = new Set<string>();
  const fonts = (doc as Document & { fonts?: FontFaceSet }).fonts;

  const measure = ((request: TextMeasureRequest) => {
    const font = `${request.fontSize}px ${resolveTextFontFamilyCss(request.fontFamily)}`;
    const blank = request.text.trim().length === 0;
    const key = `${font}\u0000${blank ? "" : request.text}`;
    if (cache.has(key)) return cache.get(key) ?? null;

    if (context === undefined) {
      context = doc.createElement("canvas").getContext("2d");
    }
    if (!context) return null;

    if (fonts && !requested.has(font)) {
      requested.add(font);
      try {
        if (!fonts.check(font)) {
          fonts
            .load(font)
            .then(onFontLoaded)
            .catch(() => undefined);
        }
      } catch {
        // Invalid font shorthand: keep the fallback metrics.
      }
    }

    context.font = font;
    const metrics = context.measureText(blank ? "x" : request.text);
    const fontAscent = metrics.fontBoundingBoxAscent;
    const fontDescent = metrics.fontBoundingBoxDescent;
    const result: TextVerticalMetrics | null =
      Number.isFinite(fontAscent) && Number.isFinite(fontDescent)
        ? {
            fontAscent,
            fontDescent,
            inkAscent: blank ? 0 : metrics.actualBoundingBoxAscent,
            inkDescent: blank ? 0 : metrics.actualBoundingBoxDescent,
          }
        : null;

    if (cache.size > 2000) cache.clear();
    cache.set(key, result);
    return result;
  }) as TextVerticalMeasurer & { clear: () => void };

  measure.clear = () => cache.clear();
  return measure;
}

let installed = false;

/** Idempotent; no-op outside the browser. */
export function installSvgTextMeasurer(): void {
  if (
    installed ||
    typeof window === "undefined" ||
    typeof document === "undefined"
  ) {
    return;
  }

  installed = true;
  const measurer = createSvgTextMeasurer(document) as TextLineMeasurer & {
    clear?: () => void;
  };
  // Stage 5: DesignNext measureTextSync once its font is ready; the browser
  // measure is DesignNext's provisional fallback while it loads.
  setTextLineMeasurer(
    (request) => measureDesignNextTextLine(request) ?? measurer(request),
  );
  setTextGlyphVisualBounds(textGlyphVisualBounds);

  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  const strokeHitTester = createTextStrokeHitTester(document);
  const refresh = () => {
    measurer.clear?.();
    vertical.clear();
    paint.clear();
    notifyTextMetricsChanged();
    strokeHitTester.clear();
  };
  const vertical = createCanvasVerticalMeasurer(document, refresh);
  const paint = createTextPaintBoundsMeasurer(document);
  setTextPaintBoundsMeasurer(paint);
  setTextStrokeHitTester(strokeHitTester);
  setTextVerticalMeasurer(vertical);

  onDesignNextTextFontReady(refresh);
  if (fonts) {
    fonts.ready.then(refresh).catch(() => undefined);
    fonts.addEventListener?.("loadingdone", refresh);
  }
}
