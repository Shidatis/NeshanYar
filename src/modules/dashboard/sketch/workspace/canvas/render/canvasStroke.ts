import type { Stroke } from "../../../domain/documents/appearance";
import { MIN_STROKE_WIDTH_PX } from "../../../domain/documents/strokeWidthUnits";

// Compress physical widths for distant views. Once the real projected
// width exceeds the guide, let the renderer use the original geometry.
export function strokeGuidePx(width: number) {
  return 1 + Math.log2(Math.max(1, width / MIN_STROKE_WIDTH_PX)) / 2;
}

export function screenStrokeOverride(stroke: Stroke | null | undefined, zoom: number) {
  if (!stroke) return 0;
  if (stroke.mode === "hairline") return 1;
  if (!(stroke.width > 0)) return 0;
  const guide = strokeGuidePx(stroke.width);
  return stroke.width * zoom < guide ? guide : 0;
}
