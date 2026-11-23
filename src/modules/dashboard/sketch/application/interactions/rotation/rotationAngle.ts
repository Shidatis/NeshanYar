import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";

export function normalizeEditorAngle(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

export function getItemEditorRotation(item: SketchItem): number {
  if (
    item.rotationDegrees !== undefined &&
    Number.isFinite(item.rotationDegrees)
  ) {
    return normalizeEditorAngle(item.rotationDegrees);
  }

  const { a, b } = item.transform;

  return svgAngleToEditorAngle((Math.atan2(b, a) * 180) / Math.PI);
}
/**
 * SVG uses screen coordinates (Y increases downward).
 * Editor displays counterclockwise as positive.
 */
export function svgAngleToEditorAngle(svgAngle: number): number {
  return normalizeEditorAngle(-svgAngle);
}

export function editorDeltaToSvgDelta(editorDelta: number): number {
  return -editorDelta;
}
