import { formatNumber, p2e } from "st/utils/parser";

type MeasureInput = number | string | null | undefined;

const toFiniteNumber = (value: MeasureInput): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const cleaned = p2e(String(value)).replace(/,/g, "").trim();
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
};

/** حداکثر ۳ رقم اعشار، صفرهای اضافه حذف می‌شود */
const formatMeasureNumber = (value: number): string => {
  const rounded = Math.round(value * 1000) / 1000;
  if (Number.isInteger(rounded)) return formatNumber(rounded);
  return formatNumber(Number(rounded.toFixed(3)));
};

type LengthUnit = "mm" | "cm" | "m";

const pickLengthUnit = (mm: number): LengthUnit => {
  const abs = Math.abs(mm);
  if (abs >= 1000) return "m";
  if (abs >= 10) return "cm";
  return "mm";
};

const lengthUnitLabel: Record<LengthUnit, string> = {
  mm: "میلی‌متر",
  cm: "سانتی‌متر",
  m: "متر",
};

const convertMm = (mm: number, unit: LengthUnit): number => {
  if (unit === "m") return mm / 1000;
  if (unit === "cm") return mm / 10;
  return mm;
};

/**
 * طول ذخیره‌شده بر حسب میلی‌متر را برای نمایش تبدیل می‌کند.
 * مثال: ۳۰ → ۳ سانتی‌متر | ۳۰۰۰ → ۳ متر | ۵ → ۵ میلی‌متر
 */
export const formatLengthFromMm = (
  value: MeasureInput,
  options?: { withUnit?: boolean },
): string => {
  const mm = toFiniteNumber(value);
  if (mm === null) return "";

  const withUnit = options?.withUnit ?? true;
  const unit = pickLengthUnit(mm);
  const amount = formatMeasureNumber(convertMm(mm, unit));
  return withUnit ? `${amount} ${lengthUnitLabel[unit]}` : amount;
};

/**
 * سایز بر حسب میلی‌متر — تکی یا بازه مثل "100-300"
 */
export const formatSizeFromMm = (
  size?: MeasureInput,
  secondSize?: MeasureInput,
  options?: { withUnit?: boolean },
): string => {
  const withUnit = options?.withUnit ?? true;

  // رشتهٔ بازه داخل یک فیلد
  if (
    typeof size === "string" &&
    size.includes("-") &&
    secondSize == null
  ) {
    const [fromRaw, toRaw] = size.split("-").map((part) => part.trim());
    return formatSizeFromMm(fromRaw, toRaw, options);
  }

  const from = toFiniteNumber(size);
  const to = toFiniteNumber(secondSize);

  if (from === null && to === null) return "";
  if (from !== null && to === null) return formatLengthFromMm(from, options);
  if (from === null && to !== null) return formatLengthFromMm(to, options);

  const unit = pickLengthUnit(Math.max(Math.abs(from!), Math.abs(to!)));
  const left = formatMeasureNumber(convertMm(from!, unit));
  const right = formatMeasureNumber(convertMm(to!, unit));
  return withUnit
    ? `${left}-${right} ${lengthUnitLabel[unit]}`
    : `${left}-${right}`;
};

/**
 * وزن ذخیره‌شده بر حسب گرم را برای نمایش تبدیل می‌کند.
 * مثال: ۵۰۰ → ۵۰۰ گرم | ۳۰۰۰ → ۳ کیلوگرم
 */
export const formatWeightFromGrams = (
  value: MeasureInput,
  options?: { withUnit?: boolean },
): string => {
  const grams = toFiniteNumber(value);
  if (grams === null) return "";

  const withUnit = options?.withUnit ?? true;
  const abs = Math.abs(grams);

  if (abs >= 1000) {
    const amount = formatMeasureNumber(grams / 1000);
    return withUnit ? `${amount} کیلوگرم` : amount;
  }

  const amount = formatMeasureNumber(grams);
  return withUnit ? `${amount} گرم` : amount;
};

export const formatThicknessFromMm = formatLengthFromMm;

export function formatCompactPrice(price: number,showText:boolean = true): string {
  const million = price / 1_000_000;

  return `${Number.isInteger(million) ? million : million.toFixed(1)} ${showText ? "م.ت" : ""}`;
}