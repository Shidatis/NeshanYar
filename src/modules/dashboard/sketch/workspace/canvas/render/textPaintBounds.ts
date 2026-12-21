import type { Rect } from "@/modules/dashboard/sketch/domain/documents";
import {
  layoutText,
  resolveTextFontFamilyCss,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import {
  boundsFromPoints,
  unionBounds,
} from "@/modules/dashboard/sketch/domain/transform/bounds";
import {
  expandVisualBounds,
  transformedVisualRect,
  visualStrokeRadius,
} from "@/modules/dashboard/sketch/domain/transform/visualBounds";
import type { VisualBoundsResolver } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import { assertMatrix } from "@/modules/dashboard/sketch/domain/transform/matrix";
import { designNextStrokeScale } from "@/modules/dashboard/sketch/domain/transform/strokeScale";

/** Measure actual rasterized glyph paint, not the font's line/advance box.
 * Quantized raster quality; bounded working bitmap and geometry cache.
 * Same font, spacing, baselines, direction, joins and stroke width as SVG.
 */
type ExtendedCanvasRenderingContext2D = CanvasRenderingContext2D & {
  letterSpacing?: string;
  textRendering?:
    "auto" | "optimizeSpeed" | "optimizeLegibility" | "geometricPrecision";
};
export function createTextPaintBoundsMeasurer(
  doc: Document,
): VisualBoundsResolver & { clear: () => void } {
  const canvas = doc.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const textCtx = ctx as ExtendedCanvasRenderingContext2D | null;
  const cache = new Map<string, Rect | null>();
  const measure = ((item, options) => {
    if (!ctx || item.type !== "text" || !item.text.trim()) return null;
    const worldRadius = visualStrokeRadius(item.stroke, options);
    assertMatrix(item.transform);
    const hairline = item.stroke?.mode === "hairline";
    // Normal: DesignNext model (C-4-F stretch fix), the stroke is painted in
    // LOCAL units (width / hypot(a, b)) and scaled with the glyphs, exactly
    // like the canvas and the SVG export. Hairline stays in world/CSS px.
    const radius = hairline
      ? worldRadius
      : worldRadius / designNextStrokeScale(item.transform);
    // Only an outside Normal stroke adds paint beyond the glyph silhouette;
    // inside / hairline paint is scale-invariant in the oriented space.
    const drawsStroke =
      radius > 0 && !hairline && item.stroke?.position === "outside";
    const { a, b, c, d, e, f } = item.transform;
    const scaleX = Math.hypot(a, c),
      scaleY = Math.hypot(b, d);
    if (!(scaleX > 0 && scaleY > 0)) return null;
    // A world-axis scale changes the extents, not the oriented glyph paint.
    // Cache that normalized paint and apply translation/axis scales cheaply.
    // Round only direction coefficients to suppress floating-point key jitter.
    const normalized = {
      a: Number((a / scaleX).toFixed(12)),
      c: Number((c / scaleX).toFixed(12)),
      b: Number((b / scaleY).toFixed(12)),
      d: Number((d / scaleY).toFixed(12)),
      e: 0,
      f: 0,
    };
    // Raster quality changes only at powers of two, not on every zoom/resize.
    // Keep a high-quality base across ordinary zooms; zooming out must not
    // replace a tight box with a coarser, visibly different one.
    const quality = Math.max(
      2,
      2 ** Math.ceil(Math.log2(Math.max(scaleX, scaleY) * options.zoom)),
    );
    const key = JSON.stringify([
      item.text,
      item.fontFamily,
      item.fontSize,
      item.letterSpacing,
      item.mode,
      item.frame,
      normalized,
      drawsStroke ? radius : 0,
      item.stroke?.join,
      item.stroke?.miterLimit,
      item.stroke?.position,
      quality,
    ]);
    const toWorld = (bounds: Rect | null): Rect | null => {
      if (!bounds) return null;
      const world = {
        x: bounds.x * scaleX + e,
        y: bounds.y * scaleY + f,
        width: bounds.width * scaleX,
        height: bounds.height * scaleY,
      };
      return hairline ? expandVisualBounds(world, radius) : world;
    };
    if (cache.has(key)) return toWorld(cache.get(key) ?? null);
    const layout = layoutText(item);
    const font = `${item.fontSize}px ${resolveTextFontFamilyCss(item.fontFamily)}`;
    const configure = (line: (typeof layout.entries)[number]) => {
      ctx.font = font;
      ctx.textAlign = "right";
      ctx.textBaseline = "alphabetic";
      ctx.direction = line.direction;
      if (textCtx) {
        textCtx.letterSpacing = `${item.letterSpacing}px`;
        textCtx.textRendering = "geometricPrecision";
      }
    };
    const lines = layout.entries.filter(
      (line) => line.visible && line.text.trim(),
    );
    const ink = unionBounds(
      lines.map((line) => {
        configure(line);
        const m = ctx.measureText(line.text);
        return {
          x: layout.anchorX - m.actualBoundingBoxLeft,
          y: line.baseline - m.actualBoundingBoxAscent,
          width: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
          height: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
        };
      }),
    );
    if (!ink) return null;
    // The generous miter envelope is ONLY a scratch buffer. Its empty pixels
    // are discarded below; it is never used as the displayed selection box.
    const reach = drawsStroke
      ? radius * (item.stroke?.join === "miter" ? item.stroke.miterLimit : 1)
      : 0;
    const buffer = transformedVisualRect(
      expandVisualBounds(ink, reach + 2 / quality),
      normalized,
    );
    const resolution = Math.min(
      quality * 2,
      4096 / Math.max(buffer.width, buffer.height),
      Math.sqrt(4_000_000 / Math.max(1, buffer.width * buffer.height)),
    );
    if (!(resolution > 0)) return null;
    canvas.width = Math.max(1, Math.ceil(buffer.width * resolution) + 2);
    canvas.height = Math.max(1, Math.ceil(buffer.height * resolution) + 2);
    ctx.setTransform(
      resolution * normalized.a,
      resolution * normalized.b,
      resolution * normalized.c,
      resolution * normalized.d,
      -resolution * buffer.x + 1,
      -resolution * buffer.y + 1,
    );
    if (layout.mode === "paragraph") {
      ctx.beginPath();
      ctx.rect(0, 0, layout.width, layout.height);
      ctx.clip();
    }
    ctx.fillStyle = "#000";
    ctx.strokeStyle = "#000";
    ctx.lineJoin = item.stroke?.join ?? "miter";
    ctx.miterLimit = item.stroke?.miterLimit ?? 4;
    ctx.lineWidth = 2 * radius;
    for (const line of lines) {
      configure(line);
      // Inside stroke never extends beyond the glyph ink silhouette.
      // For inside, the glyph fill gives the correct outer paint envelope.
      // Outside needs the outer stroke envelope in addition to glyph ink.
      if (drawsStroke) {
        ctx.strokeText(line.text, layout.anchorX, line.baseline);
      }
      ctx.fillText(line.text, layout.anchorX, line.baseline);
    }
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let left = canvas.width,
      top = canvas.height,
      right = -1,
      bottom = -1;
    for (let y = 0; y < canvas.height; y++) {
      const row = y * canvas.width * 4;
      for (let x = 0; x < canvas.width; x++) {
        if (data[row + x * 4 + 3] < 8) continue;
        left = Math.min(left, x);
        top = Math.min(top, y);
        bottom = y;
        // Only row endpoints affect the bounds; skip all interior paint.
        for (let end = canvas.width - 1; end >= x; end--) {
          if (data[row + end * 4 + 3] < 8) continue;
          right = Math.max(right, end);
          break;
        }
        break;
      }
    }
    const result: Rect | null =
      right < left
        ? null
        : boundsFromPoints([
            {
              x: buffer.x + (left - 1) / resolution,
              y: buffer.y + (top - 1) / resolution,
            },
            {
              x: buffer.x + right / resolution,
              y: buffer.y + bottom / resolution,
            },
          ]);
    if (cache.size >= 128) cache.delete(cache.keys().next().value);
    cache.set(key, result);
    return toWorld(result);
  }) as VisualBoundsResolver & { clear: () => void };
  measure.clear = () => cache.clear();
  return measure;
}
