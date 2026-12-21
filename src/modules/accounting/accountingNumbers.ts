import { p2e } from "st/utils/parser";

/** Parse API/form amounts such as `50000.00` or `50,000.00` without dropping the decimal point. */
export const readAccountingNumber = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !value.trim()) return null;

  const normalized = p2e(value)
    .replace(/٫/g, ".")
    .replace(/[,٬\s]/g, "")
    .trim();
  if (!normalized) return null;

  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
};

/** Backend decimals like `50000.00` become a plain input value `50000`. */
export const toPlainAccountingNumber = (value: unknown) => {
  const n = readAccountingNumber(value);
  return n == null ? "" : String(n);
};
