export const CONTRAST_KEY = "neshanyar-contrast";

export const CONTRASTS = ["normal", "high"] as const;

export type ContrastId = (typeof CONTRASTS)[number];

export const DEFAULT_CONTRAST: ContrastId = "normal";

export const CONTRAST_LABELS: Record<ContrastId, string> = {
  normal: "معمولی",
  high: "بالا",
};

export function parseContrast(value: string | undefined | null): ContrastId {
  return (CONTRASTS as readonly string[]).includes(value ?? "")
    ? (value as ContrastId)
    : DEFAULT_CONTRAST;
}
