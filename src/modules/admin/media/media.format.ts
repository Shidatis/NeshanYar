import { p2e } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

export const formatMediaBytes = (bytes?: number) => {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${String(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${String(Math.round(kb))} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
};

export const formatMediaDate = (value?: string) => {
  if (!value) return "—";
  return p2e(String(toJalali(value, false)));
};

export const mediaAltText = (
  altText: string | Record<string, unknown> | null | undefined,
  fallback: string,
) => {
  if (typeof altText === "string" && altText.trim()) return altText.trim();
  return fallback;
};
