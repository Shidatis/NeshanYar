import { pickDefaultItem } from "@/modules/dashboard/pricing/form/pickDefault";

export type PricingOptionItem<T extends string | number = string | number> = {
  value: T;
  isDefault?: boolean;
};

/** API گاهی `{ value, isDefault }` و گاهی `string[]` / `number[]` می‌دهد */
export type PricingOptionInput<T extends string | number = string | number> =
  | T
  | PricingOptionItem<T>;

export const readPricingOptionValue = <T extends string | number>(
  item: PricingOptionInput<T>,
): T => {
  if (item !== null && typeof item === "object" && "value" in item) {
    return item.value;
  }
  return item as T;
};

export const toPricingComboItems = <T extends string | number>(
  items: Array<PricingOptionInput<T>> | null | undefined,
) =>
  (items ?? []).map((item) => {
    const value = readPricingOptionValue(item);
    return {
      id: String(value),
      label: String(value),
      isDefault:
        item !== null && typeof item === "object" && "isDefault" in item
          ? item.isDefault === true
          : false,
    };
  });

export const hasPricingOption = <T extends string | number>(
  items: Array<PricingOptionInput<T>> | undefined,
  value: string | number,
): boolean => {
  if (!items || items.length === 0) return true;
  return items.some(
    (item) => String(readPricingOptionValue(item)) === String(value),
  );
};

/** مقدار پیش‌فرض از isDefault؛ در غیر این صورت fallback اگر در لیست باشد */
export const pickPricingDefault = <T extends string | number>(
  items: Array<PricingOptionInput<T>> | null | undefined,
  fallback?: string | number | null,
): string | null => {
  const objectItems = (items ?? []).filter(
    (item): item is PricingOptionItem<T> =>
      item !== null && typeof item === "object" && "value" in item,
  );
  const fromFlag = pickDefaultItem(objectItems)?.value;
  if (fromFlag != null && fromFlag !== "") return String(fromFlag);

  if (fallback == null || fallback === "") return null;
  if (!items?.length) return String(fallback);

  return items.some(
    (item) => String(readPricingOptionValue(item)) === String(fallback),
  )
    ? String(fallback)
    : null;
};

/** اگر فیلد خالی باشد، مقدار پیش‌فرض لیست را برمی‌گرداند */
export const nextPricingDefault = <T extends string | number>(
  current: string | null | undefined,
  items: Array<PricingOptionInput<T>> | null | undefined,
  fallback?: string | number | null,
): string | null => {
  if (current != null && current !== "") return null;
  return pickPricingDefault(items, fallback);
};

/** isDefault، وگرنه fallback، وگرنه اولین آیتم لیست */
export const nextPricingDefaultOrFirst = <T extends string | number>(
  current: string | null | undefined,
  items: Array<PricingOptionInput<T>> | null | undefined,
  fallback?: string | number | null,
): string | null => {
  if (current != null && current !== "") return null;
  if (!items?.length) return null;

  const fromFlagOrFallback = pickPricingDefault(items, fallback);
  if (fromFlagOrFallback != null) return fromFlagOrFallback;

  return String(readPricingOptionValue(items[0]));
};
