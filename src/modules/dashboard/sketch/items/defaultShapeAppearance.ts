import type { Appearance } from "@/modules/dashboard/sketch/domain/documents/appearance";

/**
 * Default appearance for newly created shapes.
 *
 * Corel-like behavior:
 * - No fill
 * - Thin black outline
 * - Centered stroke
 * - Stroke does not scale with the object
 *
 * Width 1px is an approximation of hairline.
 */
export function createDefaultShapeAppearance(): Appearance {
  return {
    fill: null,

    stroke: {
      color: "#111",
      width: 0.288,
      join: "miter",
      miterLimit: 4,
      position: "center",
      scaleWithObject: false,
      mode: "hairline",
    },
  };
}
