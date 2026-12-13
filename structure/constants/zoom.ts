export const ZOOM_KEY = "neshanyar-zoom";

/** Percent values; ThemeSwitcher-style discrete steps for the roller control */
export const ZOOM_MIN = 90;
export const ZOOM_MAX = 125;
export const ZOOM_STEP = 5;
export const DEFAULT_ZOOM = 100;

export type ZoomPercent = number;

export function parseZoom(value: string | undefined | null): ZoomPercent {
  // Number(null) / Number("") === 0; treat missing as default, not ZOOM_MIN.
  if (value == null || value === "") return DEFAULT_ZOOM;
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_ZOOM;
  const stepped = Math.round(n / ZOOM_STEP) * ZOOM_STEP;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, stepped));
}

export function zoomToCssFactor(zoom: ZoomPercent): string {
  return String(zoom / 100);
}
