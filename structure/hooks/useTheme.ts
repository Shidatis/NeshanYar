"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_THEME,
  THEME_BROWSER_COLORS,
  THEME_KEY,
  parseTheme,
  type ThemeId,
} from "st/constants/theme";

export function applyTheme(theme: ThemeId) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  document.cookie = `${THEME_KEY}=${theme};path=/;max-age=31536000;SameSite=Lax`;

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_BROWSER_COLORS[theme]);
}

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const readTheme = () =>
  parseTheme(document.documentElement.getAttribute("data-theme"));

export function useTheme(initialTheme: ThemeId = DEFAULT_THEME) {
  return useSyncExternalStore(subscribeToTheme, readTheme, () => initialTheme);
}
