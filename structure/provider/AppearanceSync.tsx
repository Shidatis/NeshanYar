"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import {
  BRAND_KEY,
  DEFAULT_BRAND,
  parseBrand,
  type BrandId,
} from "st/constants/brand";
import {
  PUBLIC_BRAND,
  PUBLIC_THEME,
  isPrivateAppearancePath,
} from "st/constants/appearance";
import {
  DEFAULT_THEME,
  THEME_BROWSER_COLORS,
  THEME_KEY,
  parseTheme,
  type ThemeId,
} from "st/constants/theme";

/** Print always uses light + Shidatis (DOM only; storage stays unchanged). */
const PRINT_THEME: ThemeId = DEFAULT_THEME;
const PRINT_BRAND: BrandId = DEFAULT_BRAND;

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

const readDomAppearance = (): { theme: ThemeId; brand: BrandId } => ({
  theme: parseTheme(document.documentElement.getAttribute("data-theme")),
  brand: parseBrand(document.documentElement.getAttribute("data-brand")),
});

export default function AppearanceSync() {
  const pathname = usePathname() || "/";

  useLayoutEffect(() => {
    if (isPrivateAppearancePath(pathname)) {
      applyDom(parseTheme(storedValue(THEME_KEY)), parseBrand(storedValue(BRAND_KEY)));
      return;
    }
    applyDom(PUBLIC_THEME, PUBLIC_BRAND);
  }, [pathname]);

  useLayoutEffect(() => {
    let snapshot: { theme: ThemeId; brand: BrandId } | null = null;

    const forcePrintAppearance = () => {
      if (!snapshot) snapshot = readDomAppearance();
      applyDom(PRINT_THEME, PRINT_BRAND);
    };

    const restoreAppearance = () => {
      if (!snapshot) return;
      applyDom(snapshot.theme, snapshot.brand);
      snapshot = null;
    };

    window.addEventListener("beforeprint", forcePrintAppearance);
    window.addEventListener("afterprint", restoreAppearance);

    const printMq = window.matchMedia("print");
    const onPrintMq = (event: MediaQueryListEvent) => {
      if (event.matches) forcePrintAppearance();
      else restoreAppearance();
    };
    printMq.addEventListener("change", onPrintMq);

    return () => {
      window.removeEventListener("beforeprint", forcePrintAppearance);
      window.removeEventListener("afterprint", restoreAppearance);
      printMq.removeEventListener("change", onPrintMq);
      restoreAppearance();
    };
  }, []);

  return null;
}
