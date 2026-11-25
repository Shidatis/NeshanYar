import type { Point } from "@/modules/dashboard/sketch/domain/documents";

import type { TextItem } from "@/modules/dashboard/sketch/domain/text/textMetrics";

import {
  getParagraphFrame,
  layoutText,
  measureTextLocalBounds,
  resolveTextFontFamilyCss,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

import type { TextStrokeHitTester } from "@/modules/dashboard/sketch/domain/hitTesting/text";

import { transformPoint } from "@/modules/dashboard/sketch/domain/transform/matrix";
import { designNextStrokeScale } from "@/modules/dashboard/sketch/domain/transform/strokeScale";

type InstalledHitTester = TextStrokeHitTester & {
  clear: () => void;
};

function effectiveStrokeWidth(item: TextItem, zoom: number): number {
  if (!item.stroke) return 0;

  return item.stroke.mode === "hairline" ? 1 / zoom : item.stroke.width;
}

/**
 * World-space stroke reach test. Hairline: a 1 / zoom circle. Normal:
 * DesignNext model (C-4-F stretch fix), a LOCAL disk of width / hypot(a, b)
 * mapped by the text transform (an ellipse after a non-uniform stretch).
 */
function strokeReach(item: TextItem, zoom: number) {
  const width = effectiveStrokeWidth(item, zoom);
  const { a, b, c, d } = item.transform;
  const det = a * d - b * c;

  if (item.stroke?.mode === "hairline" || !Number.isFinite(det) || det === 0) {
    return {
      extent: width,
      contains: (dx: number, dy: number) => Math.hypot(dx, dy) <= width,
    };
  }

  const local = width / designNextStrokeScale(item.transform);

  return {
    // Frobenius norm bounds the largest singular value.
    extent: local * Math.sqrt(a * a + b * b + c * c + d * d),
    contains: (dx: number, dy: number) =>
      Math.hypot((d * dx - c * dy) / det, (-b * dx + a * dy) / det) <= local,
  };
}

function withinExpandedBounds(
  item: TextItem,
  point: Point,
  radius: number,
): boolean {
  const bounds = measureTextLocalBounds(item);
  if (!bounds) return false;

  const { x, y, width, height } = bounds;

  const corners = [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ].map((p) => transformPoint(item.transform, p));

  const minX = Math.min(...corners.map((p) => p.x));
  const maxX = Math.max(...corners.map((p) => p.x));
  const minY = Math.min(...corners.map((p) => p.y));
  const maxY = Math.max(...corners.map((p) => p.y));

  return (
    point.x >= minX - radius &&
    point.x <= maxX + radius &&
    point.y >= minY - radius &&
    point.y <= maxY + radius
  );
}

/**
 * Browser-only precise glyph proximity test.
 *
 * Rasterizes a small region in DOCUMENT coordinates
 * around the pointer instead of the entire text.
 *
 * Normal stroke radius is fixed in document units.
 * Hairline radius is 1 / zoom.
 */
export function createTextStrokeHitTester(doc: Document): InstalledHitTester {
  const canvas = doc.createElement("canvas");
  const ctx = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  const test: InstalledHitTester = Object.assign(
    (item: TextItem, point: Point, zoom: number): boolean => {
      if (
        !ctx ||
        !item.text.trim() ||
        !item.stroke ||
        item.stroke.position !== "outside" ||
        item.stroke.color.toLowerCase() === "none" ||
        !Number.isFinite(zoom) ||
        zoom <= 0 ||
        !Number.isFinite(point.x) ||
        !Number.isFinite(point.y)
      ) {
        return false;
      }

      const reachShape = strokeReach(item, zoom);
      const radius = reachShape.extent;

      if (!Number.isFinite(radius) || radius <= 0) {
        return false;
      }

      // Avoid raster work away from the text.
      if (!withinExpandedBounds(item, point, radius + 2 / zoom)) {
        return false;
      }

      // Two or more samples per CSS pixel for thin hairlines.
      // Cap raster size to avoid excessive work on pointermove.
      const desiredResolution = Math.max(2, Math.min(8, zoom * 2));

      const halfSize = radius + 2 / desiredResolution;
      const extent = halfSize * 2;

      const resolution = Math.min(desiredResolution, 384 / extent);

      if (!Number.isFinite(resolution) || resolution <= 0) {
        return false;
      }

      const size = Math.max(
        3,
        Math.min(384, Math.ceil(extent * resolution) + 2),
      );

      canvas.width = size;
      canvas.height = size;

      const { a, b, c, d, e, f } = item.transform;

      // Canvas coordinates: document -> raster around pointer.
      const origin = size / 2;
      ctx.save();
      try {
        ctx.setTransform(
          resolution * a,
          resolution * b,
          resolution * c,
          resolution * d,
          origin + resolution * (e - point.x),
          origin + resolution * (f - point.y),
        );

        const frame = getParagraphFrame(item);

        if (frame) {
          ctx.beginPath();
          ctx.rect(0, 0, frame.width, frame.height);
          ctx.clip();
        }

        const layout = layoutText(item);
        const fontFamily = resolveTextFontFamilyCss(item.fontFamily);

        ctx.font = `${item.fontSize}px ${fontFamily}`;
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = "#000";

        // Available in newer browsers; older typings may omit it.
        const textCtx = ctx as CanvasRenderingContext2D & {
          letterSpacing?: string;
        };

        if ("letterSpacing" in textCtx) {
          textCtx.letterSpacing = `${item.letterSpacing}px`;
        }

        for (const line of layout.entries) {
          if (!line.visible) continue;

          const text = frame
            ? line.text.replace(/[ \t\u00a0]+$/, "")
            : line.text;

          if (!text.trim()) continue;

          const rtl = line.direction === "rtl";

          ctx.direction = rtl ? "rtl" : "ltr";
          ctx.textAlign = rtl ? "start" : "end";

          ctx.fillText(text, layout.anchorX, line.baseline);
        }

        const pixels = ctx.getImageData(0, 0, size, size).data;

        const center = size / 2;
        const centerX = Math.floor(center);
        const centerY = Math.floor(center);

        const alphaAt = (x: number, y: number): number => {
          if (x < 0 || y < 0 || x >= size || y >= size) {
            return 0;
          }

          return pixels[(y * size + x) * 4 + 3];
        };

        // Only the exterior of the glyph is handled here.
        // Existing hitTestText handles the geometric text box.
        if (alphaAt(centerX, centerY) >= 128) {
          return false;
        }

        const pixelRadius = radius * resolution;
        const searchRadius = Math.ceil(pixelRadius + 1);
        const radiusSquared = (pixelRadius + 0.5) * (pixelRadius + 0.5);

        for (let dy = -searchRadius; dy <= searchRadius; dy++) {
          for (let dx = -searchRadius; dx <= searchRadius; dx++) {
            if (dx * dx + dy * dy > radiusSquared) {
              continue;
            }

            // Half a raster pixel tolerance toward the pointer.
            const length = Math.hypot(dx, dy);
            const shrink =
              length > 0 ? Math.max(0, length - 0.5) / length : 0;

            if (
              !reachShape.contains(
                (dx * shrink) / resolution,
                (dy * shrink) / resolution,
              )
            ) {
              continue;
            }

            if (alphaAt(centerX + dx, centerY + dy) >= 128) {
              return true;
            }
          }
        }

        return false;
      } finally {
        ctx.restore();
      }
    },

    {
      clear: () => {
        canvas.width = 1;
        canvas.height = 1;
      },
    },
  );

  return test;
}
