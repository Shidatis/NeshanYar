export const BRAND_KEY = "neshanyar-brand";

export const BRANDS = [
  "shidatis",
  "crm",
  "ocean",
  "forest",
  "autumn",
  "indigo",
  "emerald",
  "sand",
  "navy",
  "graphite",
  "rose",
] as const;

export type BrandId = (typeof BRANDS)[number];

export const DEFAULT_BRAND: BrandId = "shidatis";

export const BRAND_LABELS: Record<BrandId, string> = {
  shidatis: "شیداتیس",
  crm: "بنفش",
  ocean: "آبی اقیانوس",
  forest: "سبز جنگل",
  autumn: "نارنجی پاییز",
  indigo: "نیلی",
  emerald: "سبز زمرد",
  sand: "کهربایی",
  navy: "سرمه‌ای",
  graphite: "خاکستری تیره",
  rose: "صورتی گلی",
};

/** Primary-500 hex per brand — for swatches in BrandSwitcher */
export const BRAND_COLORS: Record<BrandId, string> = {
  shidatis: "#0C9E9E",
  crm: "#8B5DFF",
  ocean: "#147DC8",
  forest: "#239B46",
  autumn: "#F06428",
  indigo: "#4B3CDC",
  emerald: "#047857",
  sand: "#C4A035",
  navy: "#1E40AF",
  graphite: "#334155",
  rose: "#B0506C",
};

export function parseBrand(value: string | undefined | null): BrandId {
  return (BRANDS as readonly string[]).includes(value ?? "")
    ? (value as BrandId)
    : DEFAULT_BRAND;
}
