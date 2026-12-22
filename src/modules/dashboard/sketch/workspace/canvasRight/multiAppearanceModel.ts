import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";

import type { Appearance, Stroke } from "@/modules/dashboard/sketch/domain/documents/appearance";

import {
  isAppearanceEditable,
  sameColor,
} from "@/modules/dashboard/sketch/operations/set-item-appearance/definition";

export const MIXED = "mixed" as const;

export type SharedValue<T> = T | typeof MIXED | undefined;

export function getSharedValue<T>(
  values: readonly T[],
  equals: (a: T, b: T) => boolean = Object.is,
): SharedValue<T> {
  if (!values.length) return undefined;

  const first = values[0];

  return values.every((value) => equals(first, value)) ? first : MIXED;
}

export function getMultiAppearance(items: readonly SketchItem[]) {
  const targets = items.filter(
    (item) =>
      isAppearanceEditable(item) ||
      (item.type === "svg" && item.importedAppearance !== undefined),
  );
  const appearances = items.flatMap<Appearance & { paintMode: "single" | "mixed" }>((item) => {
    if (isAppearanceEditable(item)) {
      return [
        {
          fill: item.fill,
          stroke: item.stroke,
          paintMode: "single" as const,
        },
      ];
    }

    if (item.type === "svg" && item.importedAppearance) {
      const parts = item.importedAppearance.parts;
      if (parts?.length) return parts.map(part => ({ ...part, paintMode: "single" as const }));
      return [item.importedAppearance];
    }

    return [];
  });

  const editable =
    items.length > 0 &&
    targets.length === items.length &&
    targets.every((item) => item.visible);

  const strokes = appearances
    .map((item) => item.stroke)
    .filter((stroke): stroke is Stroke => stroke !== null && stroke.width > 0);

  return {
    editable,

    ids: targets.map((item) => item.id),

    hasStroke: strokes.length > 0,

    hasJoin: strokes.length > 0,

    fill: appearances.some((item) => item.paintMode === "mixed")
      ? MIXED
      : getSharedValue(
          appearances.map((item) => item.fill),
          sameColor,
        ),

    strokeColor: strokes.length ? getSharedValue(strokes.map(s => s.color), sameColor) : null,
    strokeWidths: [...new Map(strokes.map(s => [s.width.toPrecision(12), s.width])).values()],

    strokeWidth: getSharedValue(strokes.map(stroke => stroke.width),
      (a, b) => Math.abs(a - b) <= 1e-10 * Math.max(a, b)),

    strokeMode: getSharedValue(strokes.map((stroke) => stroke.mode)),

    strokePosition: items.some(
      (item) => item.type === "svg" && !isAppearanceEditable(item) &&
        item.importedAppearance?.stroke && !item.importedStrokePosition,
    )
      ? undefined
      : getSharedValue(strokes.map((stroke) => stroke.position)),

    strokeJoin: getSharedValue(strokes.map((stroke) => stroke.join)),
  };
}
