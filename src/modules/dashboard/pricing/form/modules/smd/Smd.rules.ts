/** دسته‌هایی که SMD بدون نیاز به PVC هم فعال است */
export const PVC_INDEPENDENT_SMD_CATEGORIES = [
  "SimpleIron",
  "SimpleSteel",
] as const;

export const isPvcIndependentSmdCategory = (
  category?: string | null,
): boolean =>
  !!category &&
  (PVC_INDEPENDENT_SMD_CATEGORIES as readonly string[]).includes(
    category,
  );

/** آیا ماژول SMD برای این فرم باید دیده / ارسال شود */
export const isSmdActive = (
  needPVC: boolean,
  category?: string | null,
): boolean => needPVC === true || isPvcIndependentSmdCategory(category);
