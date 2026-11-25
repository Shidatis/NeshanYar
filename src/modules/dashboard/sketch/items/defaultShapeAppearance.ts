import type { Appearance } from "@/modules/dashboard/sketch/domain/documents/appearance";
import { toDocumentUnit } from "../domain/documents";
/**
 * Default appearance for newly created shapes.
 *
 * - No fill
 * - Thin black outline
 * - Outside-aligned stroke
 * - Normal stroke width is fixed in document units
 * - Hairline is one CSS pixel
 */
export function createDefaultShapeAppearance(): Appearance {
  return {
    fill: null,

    stroke: {
      color: "#111",
      width: toDocumentUnit(0.2, "mm"),
      join: "miter",
      miterLimit: 4,
      position: "outside",
      mode: "hairline",
    },
  };
}
