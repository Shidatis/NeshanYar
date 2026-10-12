export const THEME_KEY = "neshanyar-theme";

export const THEMES = ["light", "dark"] as const;

export type ThemeId = (typeof THEMES)[number];

export const DEFAULT_THEME: ThemeId = "light";

export const THEME_LABELS: Record<ThemeId, string> = {
  light: "روشن",
  dark: "تیره",
};

export function parseTheme(value: string | undefined | null): ThemeId {
  return (THEMES as readonly string[]).includes(value ?? "")
    ? (value as ThemeId)
    : DEFAULT_THEME;
}
