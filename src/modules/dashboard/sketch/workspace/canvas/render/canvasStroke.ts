import type { Stroke } from "../../../domain/documents/appearance";

// Only the preview has a minimum. The document and export keep the real width.
export function usesPixelStroke(stroke: Stroke | null | undefined, zoom: number) {
  return !!stroke && (stroke.mode === "hairline" ||
    (stroke.width > 0 && stroke.width * zoom < 1));
}

// Keep subpixel lines visible while preserving differences in coverage.
export function previewStrokeOpacity(stroke: Stroke | null | undefined, zoom: number) {
  return stroke && stroke.mode !== "hairline" && usesPixelStroke(stroke, zoom)
    ? Math.sqrt(stroke.width * zoom)
    : undefined;
}
