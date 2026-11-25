import { CLICK_DRAG_THRESHOLD_CSS_PX } from "@/modules/dashboard/sketch/tools/shapeDrawTools";

/** Fallback when the canvas cannot report the zoom (1 unit = 1 CSS px). */
export function clickThresholdInDocumentUnits(documentUnitsPerCssPixel?: number) {
  const units =
    documentUnitsPerCssPixel !== undefined &&
    Number.isFinite(documentUnitsPerCssPixel) &&
    documentUnitsPerCssPixel > 0
      ? documentUnitsPerCssPixel
      : 1;
  return { units, threshold: CLICK_DRAG_THRESHOLD_CSS_PX * units };
}
