import type { IBadgeColor } from "st/components/Badge";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";

/**
 * Feature meta convention (Fooladbam-style):
 * - Co-locate `*.meta.ts` next to the feature (not a global constants dump).
 * - English API ids, Persian labels in one `Record`.
 * - Filters use `.combo`; table cells use `.getLabel` / `.badgeColors`.
 * - Do not put column defs or filter titles in meta — only value maps.
 *
 * @example
 * // orders.meta.ts
 * export const OrderStatus = defineEnumMeta({
 *   labels: {
 *     registered: "ثبت سفارش",
 *     delivered: "تحویل",
 *     cancelled: "لغو",
 *   },
 *   badgeColors: {
 *     registered: "primary",
 *     delivered: "success",
 *     cancelled: "error",
 *   },
 * });
 *
 * // Filter:  items={OrderStatus.combo}
 * // Cell:    OrderStatus.getLabel(value)
 * // Badge:   color={OrderStatus.badgeColors?.[value]}
 */

export function toIdLabelArray<S extends string>(
  labels: Record<S, string>,
): ComboOption[] {
  return (Object.entries(labels) as [S, string][]).map(([id, label]) => ({
    id,
    label,
  }));
}

export function getComboLabel(
  comboItems: ComboOption[] | undefined,
  id: string | number | null | undefined,
  fallback = "---",
): string {
  if (id === null || id === undefined || id === "") return fallback;
  return (
    comboItems?.find((item) => String(item.id) === String(id))?.label ??
    fallback
  );
}

export type EnumMeta<S extends string> = {
  labels: Record<S, string>;
  combo: ComboOption[];
  badgeColors?: Record<S, IBadgeColor>;
  getLabel: (id: string | number | null | undefined) => string;
};

export function defineEnumMeta<S extends string>(config: {
  labels: Record<S, string>;
  badgeColors?: Record<S, IBadgeColor>;
}): EnumMeta<S> {
  const combo = toIdLabelArray(config.labels);
  return {
    labels: config.labels,
    combo,
    badgeColors: config.badgeColors,
    getLabel: (id) => getComboLabel(combo, id),
  };
}
