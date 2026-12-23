import type { Stroke } from "../../../domain/documents/appearance";

export function usesPixelStroke(stroke: Stroke | null | undefined) {
  return stroke?.mode === "hairline";
}
