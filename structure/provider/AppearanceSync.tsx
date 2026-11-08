"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { BRAND_KEY, parseBrand, type BrandId } from "st/constants/brand";
import {
  PUBLIC_BRAND,
  PUBLIC_THEME,
  isPrivateAppearancePath,
} from "st/constants/appearance";
import {
  THEME_BROWSER_COLORS,
  THEME_KEY,
  parseTheme,
  type ThemeId,
} from "st/constants/theme";

const storedValue = (key: string) => {
  let fromStore = "";
  try {
    fromStore = localStorage.getItem(key) ?? "";
  } catch {
    fromStore = "";
  }
  const match = document.cookie.match(new RegExp(`(?:^|; )${key}=([^;]*)`));
  let fromCookie = "";
  if (match?.[1]) {
    try {
      fromCookie = decodeURIComponent(match[1]);
    } catch {
      fromCookie = match[1];
    }
  }
  return fromStore || fromCookie;
};

const applyDom = (theme: ThemeId, brand: BrandId) => {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-brand", brand);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_BROWSER_COLORS[theme]);
};

export default function AppearanceSync() {
  const pathname = usePathname() || "/";

  useLayoutEffect(() => {
    if (isPrivateAppearancePath(pathname)) {
      applyDom(parseTheme(storedValue(THEME_KEY)), parseBrand(storedValue(BRAND_KEY)));
      return;
    }
    applyDom(PUBLIC_THEME, PUBLIC_BRAND);
  }, [pathname]);

  return null;
}
