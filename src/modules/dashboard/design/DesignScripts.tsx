"use client";

import { useEffect } from "react";

const SCRIPTS = [
  "/lib/opentype.js/opentype.min.js",
  "/lib/paper/paper-full.min.js",
  "/lib/arabic-reshaper/arabic-reshaper.js",
  "/lib/harfbuzzjs/hb.js",
  "/lib/harfbuzzjs/hbjs.js",
  "/lib/harfbuzzjs/design-harfbuzz.js",
  "/js/designnext/geometry/designs-vector-fonts.js",
  "/js/designnext/geometry/designs-vector-shaping.js",
  "/js/designnext/geometry/designs-vector-path.js",
  "/js/designnext/geometry/designs-vector-boolean.js",
  "/js/designnext/geometry/designs-vector-stroke.js",
  "/js/designnext/geometry/designs-vector-weld.js",
  "/js/designnext/geometry/designs-vector-textpath.js",
  "/js/designnext/geometry/designs-vector.js",
  "/js/designnext/geometry/designs-geometry.js",
  "/js/designnext/tools/designs-weld.js",
  "/js/designnext/io/designs-export-svg.js",
  "/js/designnext/io/designs-export.js",
  "/js/designnext/core/designs-history.js",
  "/js/designnext/io/designs-import.js",
  "/js/designnext/render/designs-paint.js",
  "/js/designnext/render/designs-text.js",
  "/js/designnext/ui/designs-fontpicker.js",
  "/js/designnext/ui/designs-color.js",
  "/js/designnext/tools/designs-interaction.js",
  "/js/designnext/tools/designs-keyboard.js",
  "/js/designnext/ui/designs-panels.js",
  "/js/designnext/core/designs-selection.js",
  "/js/designnext/io/designs-svgobjects.js",
  "/js/designnext/io/designs-svgscope.js",
  "/js/designnext/tools/designs-shapes.js",
  "/js/designnext/io/designs-svgmount.js",
  "/js/designnext/render/designs-chrome.js",
  "/js/designnext/render/designs-textlayout.js",
  "/js/designnext/core/designs-boxes.js",
  "/js/designnext/tools/designs-tools.js",
  "/js/designnext/core/designs-view.js",
  "/js/designnext/ui/designs-bindings.js",
  "/js/designnext/main.js",
] as const;

/** Bump on every change to public/js/* so browsers never run a stale cached copy. */
const SCRIPT_VERSION = "20261026-e7d2s3c3b-stroke-outside-native-kept";

function versioned(src: string) {
  return src + (src.includes("?") ? "&" : "?") + "v=" + SCRIPT_VERSION;
}

declare global {
  interface Window {
    DesignHarfBuzz?: {
      ready: () => Promise<unknown>;
      isReady: () => boolean;
      didFail: () => boolean;
      failMessage: string;
    };
  }
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-design-src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(src)), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = versioned(src);
    script.async = false;
    script.dataset.designSrc = src;
    script.onload = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(script);
  });
}

async function awaitHarfBuzzIfNeeded(src: string) {
  if (!src.includes("/lib/harfbuzzjs/design-harfbuzz.js")) {
    return;
  }
  const api = window.DesignHarfBuzz;
  if (!api || typeof api.ready !== "function") {
    return;
  }
  try {
    await api.ready();
  } catch (error: unknown) {
    console.error(error);
  }
}

export function DesignScripts() {
  useEffect(() => {
    let cancelled = false;

    (async () => {
      for (const src of SCRIPTS) {
        if (cancelled) {
          return;
        }
        await loadScript(src);
        if (cancelled) {
          return;
        }
        await awaitHarfBuzzIfNeeded(src);
      }
    })().catch((error: unknown) => {
      console.error(error);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
