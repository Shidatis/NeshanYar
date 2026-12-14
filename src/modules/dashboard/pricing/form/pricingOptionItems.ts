import { pickDefaultItem } from "@/modules/dashboard/pricing/form/pickDefault";

export type PricingOptionItem<T extends string | number = string | number> = {
  value: T;
  isDefault: boolean;
};

export const toPricingComboItems = (
  items: PricingOptionItem[] | null | undefined,
) =>
  (items ?? []).map((item) => ({
    id: String(item.value),
    label: String(item.value),
    isDefault: item.isDefault,
  }));

export const hasPricingOption = (
  items: PricingOptionItem[] | undefined,
  value: string | number,
): boolean => {
  if (!items || items.length === 0) return true;
  return items.some((item) => String(item.value) === String(value));
};

/** مقدار پیش‌فرض از isDefault؛ در غیر این صورت fallback اگر در لیست باشد */
export const pickPricingDefault = (
  items: PricingOptionItem[] | null | undefined,
  fallback?: string | number | null,
): string | null => {
  const fromFlag = pickDefaultItem(items)?.value;
  if (fromFlag != null && fromFlag !== "") return String(fromFlag);

  if (fallback == null || fallback === "") return null;
  if (!items?.length) return String(fallback);

  return items.some((item) => String(item.value) === String(fallback))
    ? String(fallback)
    : null;
};

/** اگر فیلد خالی باشد، مقدار پیش‌فرض لیست را برمی‌گرداند */
export const nextPricingDefault = (
  current: string | null | undefined,
  items: PricingOptionItem[] | null | undefined,
  fallback?: string | number | null,
): string | null => {
  if (current != null && current !== "") return null;
  return pickPricingDefault(items, fallback);
};
