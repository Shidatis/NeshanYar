import {
  fromDocumentUnit,
  toDocumentUnit,
  type DisplayUnit,
} from "./primitives";

/**
 * Converts stored Stroke width (px)
 * to the document display unit.
 */
export function strokeWidthToDisplay(
  widthPx: number,
  unit: DisplayUnit,
): number {
  return fromDocumentUnit(widthPx, unit);
}

/**
 * Converts user-entered Stroke width
 * to the internal document unit (px).
 */
export function strokeWidthToDocument(
  width: number,
  unit: DisplayUnit,
): number | null {
  if (!Number.isFinite(width) || width <= 0) {
    return null;
  }

  const result = toDocumentUnit(width, unit);

  return Number.isFinite(result) && result > 0 ? result : null;
}

/**
 * Formats a width without changing
 * its actual stored precision.
 */
export function formatStrokeWidth(widthPx: number, unit: DisplayUnit): string {
  const value = strokeWidthToDisplay(widthPx, unit);

  return Number(value.toPrecision(12)).toString();
}

export const MIN_STROKE_WIDTH_PX = toDocumentUnit(0.2, "mm");

// Apply the minimum only to new input, preserving existing thin strokes.
export function committedStrokeWidth(width: number, unit: DisplayUnit): number | null {
  const px = strokeWidthToDocument(width, unit);
  return px === null ? null : Math.max(MIN_STROKE_WIDTH_PX, px);
}
