"use client";

import { useLayoutEffect } from "react";
import {
  THEME_BROWSER_COLORS,
  THEME_KEY,
  parseTheme,
  type ThemeId,
} from "st/constants/theme";

const setDocumentTheme = (theme: ThemeId) => {
  document.documentElement.setAttribute("data-theme", theme);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_BROWSER_COLORS[theme]);
};

const readSavedTheme = () => {
  const cookie = document.cookie.match(new RegExp(`(?:^|; )${THEME_KEY}=([^;]*)`));
  return parseTheme(localStorage.getItem(THEME_KEY) ?? cookie?.[1]);
};

export const FORCE_LIGHT_SCRIPT = `document.documentElement.setAttribute("data-theme","light")`;


const ForceLightTheme = () => {
  useLayoutEffect(() => {
    setDocumentTheme("light");
    return () => setDocumentTheme(readSavedTheme());
  }, []);

  return null;
};

export default ForceLightTheme;
