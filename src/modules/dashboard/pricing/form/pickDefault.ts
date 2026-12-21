/**
 * انتخاب مقدار پیش‌فرض از لیست آبجکت‌هایی که `isDefault` دارند.
 * اگر چند آیتم default باشند، اولین مورد برمی‌گردد.
 */
export function pickDefaultItem<T extends { isDefault?: boolean }>(
  items: T[] | null | undefined,
): T | null {
  if (!items?.length) return null;
  return items.find((item) => item.isDefault) ?? null;
}

/** isDefault، وگرنه اولین آیتم لیست */
export function pickDefaultItemOrFirst<T extends { isDefault?: boolean }>(
  items: T[] | null | undefined,
): T | null {
  if (!items?.length) return null;
  return pickDefaultItem(items) ?? items[0] ?? null;
}

/**
 * اگر مقدار فعلی خالی باشد و candidate در لیست مجاز باشد، همان را برمی‌گرداند.
 */
export function pickDefaultValue(
  current: string | null | undefined,
  candidate: string | number | null | undefined,
  allowed: Array<string | number>,
): string | null {
  if (current != null && current !== "") return null;
  if (candidate == null || candidate === "") return null;

  const next = String(candidate);
  const isAllowed = allowed.some((item) => String(item) === next);
  return isAllowed ? next : null;
}
