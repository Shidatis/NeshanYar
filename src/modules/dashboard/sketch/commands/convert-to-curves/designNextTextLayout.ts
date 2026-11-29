import type { TextMeasureRequest } from "../../domain/text/textMetrics";
import { loadDesignNextExport } from "../export/designNextRuntime";
import { registerSketchFont } from "./designNextTextToCurves";

/**
 * Stage 5 (t171u option B): the DesignNext text measurement for the canvas.
 *
 * DesignNext sizes / lays out a text box with DesignVector.measureTextSync
 * (main.js measureTextBox -> designs-vector-shaping.js measureTextSync:
 * layoutLogicalLine = HarfBuzz shaping, BiDi runs, letter spacing) once the
 * font is loaded, and falls back to a provisional measure while it loads
 * (prefetchFont). Sketch does the same: this measurer answers with the
 * DesignNext line advance when the runtime and the font are ready, null
 * otherwise (the caller keeps its browser measure), and loads them lazily in
 * the background. The very same engine produces Convert to Curves, so the
 * canvas, the text bounds and the converted geometry share one layout.
 */
type Runtime = Awaited<ReturnType<typeof loadDesignNextExport>>;

let runtime: Runtime | null = null;
let runtimeLoading: Promise<Runtime | null> | null = null;
const fontState = new Map<string, "loading" | "ready" | "failed">();
const widthCache = new Map<string, number>();
const readyListeners = new Set<() => void>();

const isBrowser = () =>
  typeof window !== "undefined" && typeof document !== "undefined";

function loadRuntime(): Promise<Runtime | null> {
  if (!runtimeLoading) {
    runtimeLoading = Promise.all([
      import("../../domain/text/curves/vectorRuntime"),
      loadDesignNextExport(),
    ])
      .then(async ([vector, loaded]) => {
        await Promise.all([vector.loadOpenType(), vector.loadHarfBuzz()]);
        runtime = loaded;
        return loaded;
      })
      .catch(() => null);
  }
  return runtimeLoading;
}

export function refreshDesignNextTextFont(family: string): void {
  fontState.delete(family);
  widthCache.clear();
  ensureDesignNextTextFont(family);
}

/** Starts loading the runtime and this font (no-op outside the browser). */
export function ensureDesignNextTextFont(family: string): void {
  if (!isBrowser() || fontState.has(family)) return;
  fontState.set(family, "loading");
  void loadRuntime().then(async (loaded) => {
    if (!loaded) {
      fontState.set(family, "failed");
      return;
    }
    try {
      await registerSketchFont(loaded, family);
      const font = await loaded.DesignVector.loadFont(family);
      fontState.set(family, font ? "ready" : "failed");
    } catch {
      fontState.set(family, "failed");
    }
    widthCache.clear();
    for (const listener of readyListeners) listener();
  });
}

/** Resolves once this font's DesignNext measurement is ready (or failed). */
export function whenDesignNextTextFontReady(family: string): Promise<boolean> {
  if (!isBrowser()) return Promise.resolve(false);
  ensureDesignNextTextFont(family);
  if (fontState.get(family) !== "loading") {
    return Promise.resolve(isDesignNextTextFontReady(family));
  }
  return new Promise((resolve) => {
    const off = onDesignNextTextFontReady(() => {
      if (fontState.get(family) === "loading") return;
      off();
      resolve(isDesignNextTextFontReady(family));
    });
  });
}

export function isDesignNextTextFontReady(family: string): boolean {
  return runtime !== null && fontState.get(family) === "ready";
}

/** Called when a DesignNext font becomes ready (or fails). */
export function onDesignNextTextFontReady(listener: () => void): () => void {
  readyListeners.add(listener);
  return () => {
    readyListeners.delete(listener);
  };
}

/**
 * DesignNext advance width of ONE line (measureTextSync lineWidths[0]), or
 * null while the runtime / font is not ready.
 */
export function measureDesignNextTextLine(
  request: TextMeasureRequest,
): number | null {
  const { text, fontFamily, fontSize, letterSpacing } = request;
  if (!isDesignNextTextFontReady(fontFamily)) {
    ensureDesignNextTextFont(fontFamily);
    return null;
  }
  const key = `${fontFamily}\u0000${fontSize}\u0000${letterSpacing}\u0000${text}`;
  const cached = widthCache.get(key);
  if (cached !== undefined) return cached;
  let width: number | null = null;
  try {
    const result = runtime!.DesignVector.measureTextSync({
      text: text.length ? text : " ",
      fontFamily,
      fontSize,
      letterSpacing,
    });
    const value = Number(result?.lineWidths?.[0]);
    width = Number.isFinite(value) ? value : null;
  } catch {
    width = null;
  }
  if (width === null) return null;
  if (widthCache.size > 4000) widthCache.clear();
  widthCache.set(key, width);
  return width;
}
