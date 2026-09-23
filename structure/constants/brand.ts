export const BRAND_KEY = "neshanyar-brand";

export type BrandId = "shidatis" | "crm";

export const DEFAULT_BRAND: BrandId = "shidatis";

export function parseBrand(value: string | undefined | null): BrandId {
  return value === "crm" || value === "shidatis" ? value : DEFAULT_BRAND;
}
