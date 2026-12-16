import type { EditableVectorItem } from "@/modules/dashboard/sketch/domain/documents";
import {
  getParagraphFrame,
  getTextMetricsVersion,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import {
  isDesignNextTextFontReady,
  ensureDesignNextTextFont,
} from "@/modules/dashboard/sketch/commands/convert-to-curves/designNextTextLayout";
import {
  resolveSketchVisualBounds,
  type VisualBoundsResolver,
} from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";

/**
 * Stage 5 (t171u option B): DesignNext paints a text box on screen with the
 * glyph outlines of DesignVector.textBoxToWeldedPath (render/
 * designs-textlayout.js renderTextColorPreview: async, generation-guarded,
 * the previous preview stays until the new one resolves). Sketch does the
 * same with the approved Convert to Curves adapter, so the canvas shows
 * exactly the converted geometry. Results are cached by the layout inputs
 * (never by transform / stroke) and computed lazily, one at a time per item;
 * nothing heavy runs during render. Outside the browser, or while the
 * DesignNext font is not ready, there is no preview and the caller keeps its
 * SVG <text> rendering (DesignNext's provisional state).
 */
export type TextGlyphGeometry = Pick<
  EditableVectorItem,
  "vectorPaths" | "geometryPaths" | "clipFrame" | "viewBox" | "markup"
>;

const MAX_ENTRIES = 300;
const cache = new Map<string, TextGlyphGeometry | "failed">();
const lastById = new Map<string, TextGlyphGeometry>();
const inFlight = new Map<string, string>();
const queued = new Map<string, TextItem>();
const listeners = new Set<() => void>();
let version = 0;

const isBrowser = () =>
  typeof window !== "undefined" && typeof document !== "undefined";

function notify() {
  version += 1;
  for (const listener of listeners) listener();
}

export function subscribeTextGlyphPreview(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getTextGlyphPreviewVersion(): number {
  return version;
}

/** Layout inputs of the glyph geometry (transform / stroke excluded). */
export function textGlyphKey(item: TextItem): string {
  return JSON.stringify([
    item.text,
    item.fontFamily,
    item.fontSize,
    item.letterSpacing,
    getParagraphFrame(item),
    item.fill ?? null,
    item.charFills ?? null,
    // The convert box uses the text layout (measurer + font metrics).
    getTextMetricsVersion(),
  ]);
}

function start(item: TextItem, key: string) {
  inFlight.set(item.id, key);
  void import(
    "@/modules/dashboard/sketch/commands/convert-to-curves/designNextTextToCurves"
  )
    .then(({ designNextTextToVectorItem }) =>
      designNextTextToVectorItem({ ...item, stroke: null }),
    )
    .then(
      (vector) => {
        const geometry: TextGlyphGeometry = {
          vectorPaths: vector.vectorPaths,
          geometryPaths: vector.geometryPaths,
          clipFrame: vector.clipFrame,
          viewBox: vector.viewBox,
          markup: vector.markup,
        };
        if (cache.size >= MAX_ENTRIES) cache.clear();
        cache.set(key, geometry);
        lastById.set(item.id, geometry);
      },
      () => {
        cache.set(key, "failed");
      },
    )
    .finally(() => {
      inFlight.delete(item.id);
      const next = queued.get(item.id);
      queued.delete(item.id);
      if (next) request(next);
      notify();
    });
}

function request(item: TextItem) {
  const key = textGlyphKey(item);
  if (cache.has(key)) return;
  const running = inFlight.get(item.id);
  if (running === key) return;
  if (running) {
    // Latest wins: one computation per item at a time.
    queued.set(item.id, item);
    return;
  }
  start(item, key);
}

/**
 * Glyph geometry for this text, or null (keep the SVG <text> rendering).
 * While a new layout is computed the previous geometry of the same item is
 * returned, like DesignNext's preview.
 */
export function getTextGlyphPreview(item: TextItem): TextGlyphGeometry | null {
  if (!isBrowser() || !item.text.trim()) return null;
  if (!isDesignNextTextFontReady(item.fontFamily)) {
    ensureDesignNextTextFont(item.fontFamily);
    return null;
  }
  const key = textGlyphKey(item);
  const hit = cache.get(key);
  if (hit === "failed") return null;
  if (hit) return hit;
  // Scheduled outside render (no state change during render).
  queueMicrotask(() => request(item));
  return lastById.get(item.id) ?? null;
}

/** The text as the editable vector Convert to Curves produces (render only). */
export function textGlyphVectorItem(
  item: TextItem,
  geometry: TextGlyphGeometry,
): EditableVectorItem {
  return {
    id: item.id,
    type: "svg",
    name: item.name,
    visible: item.visible,
    parentId: item.parentId,
    transform: item.transform,
    fill: item.fill,
    stroke: item.stroke,
    ...geometry,
    textGradient: item.charFills?.some(Boolean) ? undefined : item.textGradient,
  } as EditableVectorItem;
}

/**
 * VisualBounds from the exact glyph geometry of this layout (never the
 * previous one), through the editable-vector resolver; null otherwise.
 */
export const textGlyphVisualBounds: VisualBoundsResolver = (item, options) => {
  if (item.type !== "text" || !isBrowser()) return null;
  const hit = cache.get(textGlyphKey(item));
  if (!hit || hit === "failed") return null;
  return resolveSketchVisualBounds(textGlyphVectorItem(item, hit), options);
};
