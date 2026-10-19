export const THEME_KEY = "neshanyar-theme";

/** Ordered light → dark; ThemeSwitcher cycles through them in this order */
export const THEMES = ["light", "dim", "dark"] as const;

export type ThemeId = (typeof THEMES)[number];

export const DEFAULT_THEME: ThemeId = "light";

export const THEME_LABELS: Record<ThemeId, string> = {
  light: "روشن",
  dim: "نیمه‌تیره",
  dark: "تیره",
};

/** Themes built on theme-dark.css; keep in sync with the `dark` variant in globals.css */
export const DARK_THEMES: readonly ThemeId[] = ["dim", "dark"];

export const THEME_BROWSER_COLORS: Record<ThemeId, string> = {
  light: "#FFFFFF",
  dim: "#2D3239",
  dark: "#1F1F1F",
};

export function isDarkTheme(theme: ThemeId): boolean {
  return DARK_THEMES.includes(theme);
}

export function parseTheme(value: string | undefined | null): ThemeId {
  return (THEMES as readonly string[]).includes(value ?? "")
    ? (value as ThemeId)
    : DEFAULT_THEME;
}
