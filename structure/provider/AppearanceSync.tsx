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
  PUBLIC_CONTRAST,
  PUBLIC_THEME,
  PUBLIC_ZOOM,
  isPrivateAppearancePath,
} from "st/constants/appearance";
import {
  CONTRAST_KEY,
  parseContrast,
  type ContrastId,
} from "st/constants/contrast";
import {
  DEFAULT_THEME,
  THEME_BROWSER_COLORS,
  THEME_KEY,
  parseTheme,
  type ThemeId,
} from "st/constants/theme";
import {
  DEFAULT_ZOOM,
  ZOOM_KEY,
  parseZoom,
  zoomToCssFactor,
  type ZoomPercent,
} from "st/constants/zoom";

/** Print always uses light + Shidatis + 100% zoom (DOM only; storage stays unchanged). */
const PRINT_THEME: ThemeId = DEFAULT_THEME;
const PRINT_BRAND: BrandId = DEFAULT_BRAND;
const PRINT_ZOOM: ZoomPercent = DEFAULT_ZOOM;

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

const applyZoomDom = (zoom: ZoomPercent, privatePath: boolean) => {
  const root = document.documentElement;
  if (!privatePath) {
    root.removeAttribute("data-zoom");
    root.style.removeProperty("--ui-zoom");
    return;
  }
  const next = parseZoom(String(zoom));
  root.setAttribute("data-zoom", String(next));
  root.style.setProperty("--ui-zoom", zoomToCssFactor(next));
};

const applyContrastDom = (contrast: ContrastId, privatePath: boolean) => {
  const root = document.documentElement;
  if (!privatePath) {
    root.removeAttribute("data-contrast");
    return;
  }
  root.setAttribute("data-contrast", parseContrast(contrast));
};

const applyDom = (
  theme: ThemeId,
  brand: BrandId,
  zoom: ZoomPercent,
  contrast: ContrastId,
  privatePath: boolean,
) => {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-brand", brand);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", THEME_BROWSER_COLORS[theme]);
  applyZoomDom(zoom, privatePath);
  applyContrastDom(contrast, privatePath);
};

const readDomAppearance = (): {
  theme: ThemeId;
  brand: BrandId;
  zoom: ZoomPercent;
  contrast: ContrastId;
} => ({
  theme: parseTheme(document.documentElement.getAttribute("data-theme")),
  brand: parseBrand(document.documentElement.getAttribute("data-brand")),
  zoom: parseZoom(document.documentElement.getAttribute("data-zoom")),
  contrast: parseContrast(
    document.documentElement.getAttribute("data-contrast"),
  ),
});

export default function AppearanceSync() {
  const pathname = usePathname() || "/";

  useLayoutEffect(() => {
    if (isPrivateAppearancePath(pathname)) {
      applyDom(
        parseTheme(storedValue(THEME_KEY)),
        parseBrand(storedValue(BRAND_KEY)),
        parseZoom(storedValue(ZOOM_KEY)),
        parseContrast(storedValue(CONTRAST_KEY)),
        true,
      );
      return;
    }
    applyDom(PUBLIC_THEME, PUBLIC_BRAND, PUBLIC_ZOOM, PUBLIC_CONTRAST, false);
  }, [pathname]);

  useLayoutEffect(() => {
    let snapshot: {
      theme: ThemeId;
      brand: BrandId;
      zoom: ZoomPercent;
      contrast: ContrastId;
      privatePath: boolean;
    } | null = null;

    const forcePrintAppearance = () => {
      if (!snapshot) {
        snapshot = {
          ...readDomAppearance(),
          privatePath: isPrivateAppearancePath(pathname),
        };
      }
      applyDom(
        PRINT_THEME,
        PRINT_BRAND,
        PRINT_ZOOM,
        snapshot.contrast,
        snapshot.privatePath,
      );
    };

    const restoreAppearance = () => {
      if (!snapshot) return;
      applyDom(
        snapshot.theme,
        snapshot.brand,
        snapshot.zoom,
        snapshot.contrast,
        snapshot.privatePath,
      );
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
  }, [pathname]);

  return null;
}
