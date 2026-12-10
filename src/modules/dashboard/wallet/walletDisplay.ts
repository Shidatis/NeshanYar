import { formatNumber } from "st/utils/parser";

export const WALLET_PLACEHOLDER = "—";

export function formatTomanAmount(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return WALLET_PLACEHOLDER;
  }
  return `${formatNumber(value, "en")} تومان`;
}