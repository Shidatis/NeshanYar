/**
 * Sketch text metrics (Stage 40-B / 40-D / 40-E).
 *
 * Pure layout contract shared by the SVG renderer, the inline editor, hit
 * testing, geometry bounds, the selection overlay, marquee, move and
 * undo/redo:
 *
 * - local origin (0, 0) = top-left of the text box;
 * - line advance = fontSize x TEXT_LINE_HEIGHT (DesignNext 1.35);
 * - baselines (Stage 40-E) come from the REAL font metrics with the CSS /
 *   DesignNext line model (geometry/designs-vector.js cssLineBaseline):
 *   baseline = top + floor((lineAdvance - (ascent + descent)) / 2) + ascent
 *   + index x lineAdvance, ascent / descent = the font's own content area
 *   (canvas fontBoundingBoxAscent / Descent in the browser). The inline
 *   textarea uses the same CSS model, so editor and canvas coincide;
 * - Paragraph content is inset by the DesignNext textBoxContentInset
 *   (11 x 7: padding 10 / 6 + 1 px border, designs-vector.js 13-21): wrap
 *   width = frame width - 2 x 11, right edge = frame width - 11;
 * - Artistic: one visual line per "\n", box = widest measured line x
 *   lineCount x lineAdvance (DesignNext fitBoxToText: the box follows the
 *   content);
 * - Paragraph: fixed frame (`item.frame`), every logical line wrapped to the
 *   frame width with the DesignNext wrap (geometry/designs-vector-textpath.js
 *   wrapParagraphLine 164-216); a line whose top is at or below the frame
 *   bottom is not drawn (overflow);
 * - every visual line is RIGHT aligned in the box (DesignNext
 *   designs-vector-textpath.js: startX = rightEdge - lineWidth).
 *
 * Resize (Stage E-40-F): a truly PROPORTIONAL resize of an Artistic text
 * changes its real fontSize (fontSize x s, operations/resize-selection),
 * the linear part of the transform is kept and only the translation moves
 * to hold the anchor. A non-proportional resize (side handle, free corner)
 * and every Paragraph resize leave fontSize alone: the item transform
 * carries that stretch (= DesignNext textScaleX / textScaleY, see
 * getTextScale). The unscaled box (base size) always comes from this
 * layout, so bounds follow the real font metrics of the new size. Widths
 * come from a pluggable measurer (svgTextMeasurer in the browser). No
 * React / DOM dependency here.
 */

import type {
  Rect,
  Size,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

export type TextItem = Extract<SketchItem, { type: "text" }>;

/** DesignNext textarea/editor line height (render/designs-textlayout.js:750). */
export const TEXT_LINE_HEIGHT = 1.35;

/**
 * Defaults for NEW text (single source of truth; existing items keep their
 * own values). DesignNext: core/designs-boxes.js createDefaultBox fontFamily
 * "Vazir"; main.js ARTISTIC_CLICK_FONT_SIZE = 24, PARAGRAPH_DRAG_FONT_SIZE = 12.
 */
export const TEXT_DEFAULT_FONT_FAMILY = "Vazir";
export const TEXT_DEFAULT_FONT_SIZE = 24;
export const TEXT_ARTISTIC_FONT_SIZE = TEXT_DEFAULT_FONT_SIZE;
export const TEXT_PARAGRAPH_FONT_SIZE = 24;

/**
 * DesignNext core/designs-selection.js beginTextCreate / finishTextCreate:
 * a press becomes a drag after |dx| + |dy| > 4 client px; a drag makes a
 * Paragraph only when the frame is at least 8 x 8 canvas units.
 */
export const TEXT_CREATE_DRAG_THRESHOLD_CSS_PX = 4;
export const TEXT_PARAGRAPH_MIN_SIZE = 8;

/**
 * Artistic font size (Stage E-40-F): any positive finite size typed in the
 * panel or produced by a proportional resize, kept to
 * TEXT_FONT_SIZE_DECIMALS decimals. The range below is an explicit
 * TECHNICAL limit (SVG / canvas measurement and the inline textarea stay
 * numerically safe), not a design cap: a value outside it, 0, a negative
 * number, NaN or Infinity is REJECTED (null, the caller keeps the previous
 * size); it is never silently changed to another size. The size list stops
 * at 200; larger sizes are typed.
 */
export const TEXT_MIN_FONT_SIZE = 0.1;
export const TEXT_MAX_FONT_SIZE = 10000;
export const TEXT_FONT_SIZE_DECIMALS = 2;

const FONT_SIZE_FACTOR = 10 ** TEXT_FONT_SIZE_DECIMALS;

/** Valid Artistic font size (rounded to 2 decimals) or null. Never clamps. */
export function normalizeTextFontSize(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  const size = Math.round(n * FONT_SIZE_FACTOR) / FONT_SIZE_FACTOR;
  if (size < TEXT_MIN_FONT_SIZE || size > TEXT_MAX_FONT_SIZE) return null;
  return size;
}

/**
 * Paragraph text keeps its previous panel contract until its own stage:
 * whole numbers, clamped to 6..1000 (Corel behaviour).
 */
export const TEXT_PARAGRAPH_MIN_FONT_SIZE = 6;
export const TEXT_PARAGRAPH_MAX_FONT_SIZE = 1000;

/** Previous (Paragraph) font size rule: rounded and clamped to 6..1000. */
export function clampTextFontSize(value: unknown): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.min(
    TEXT_PARAGRAPH_MAX_FONT_SIZE,
    Math.max(TEXT_PARAGRAPH_MIN_FONT_SIZE, Math.round(n)),
  );
}

/**
 * Font size of a panel / preview input for this item: Artistic uses
 * normalizeTextFontSize, Paragraph the previous clampTextFontSize.
 */
export function resolveTextFontSizeInput(
  item: Partial<Pick<TextItem, "mode" | "frame">>,
  value: unknown,
): number | null {
  return getParagraphFrame(item)
    ? clampTextFontSize(value)
    : normalizeTextFontSize(value);
}

/** Letter spacing in document px (DesignNext keeps it a plain number). */
export const TEXT_MIN_LETTER_SPACING = -100;
export const TEXT_MAX_LETTER_SPACING = 500;

export function clampTextLetterSpacing(value: unknown): number | null {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const clamped = Math.min(
    TEXT_MAX_LETTER_SPACING,
    Math.max(TEXT_MIN_LETTER_SPACING, n),
  );
  return Math.round(clamped * 100) / 100;
}

/**
 * Fallbacks per stored family name, used only while the real font is still
 * loading (Vazir @font-face is linked on the Sketch route, Stage 40-D).
 */
const TEXT_FONT_FALLBACKS: Readonly<Record<string, readonly string[]>> = {
  Vazir: ["Tahoma", "sans-serif"],
};

const GENERIC_FAMILIES = new Set([
  "serif",
  "sans-serif",
  "monospace",
  "cursive",
  "fantasy",
  "system-ui",
]);

/**
 * CSS font-family used by EVERY text consumer (SVG renderer, inline editor,
 * measurer), so the measured box always matches the font that is actually
 * rendered. The stored item value is not changed.
 */
export function resolveTextFontFamilyCss(fontFamily: string): string {
  const name = fontFamily.trim();
  const fallbacks = TEXT_FONT_FALLBACKS[name];

  if (!fallbacks) {
    if (!name || GENERIC_FAMILIES.has(name)) return fontFamily;
    // Quoted name + generic fallback: names with spaces/digits stay valid.
    return /^["']/.test(name) ? name : `"${name}", sans-serif`;
  }

  const primary = GENERIC_FAMILIES.has(name) ? name : `"${name}"`;
  return [primary, ...fallbacks].join(", ");
}

export interface TextMeasureRequest {
  text: string;
  fontFamily: string;
  fontSize: number;
  letterSpacing: number;
}

/** Returns the advance width (document units) of ONE line of text. */
export type TextLineMeasurer = (request: TextMeasureRequest) => number;

/**
 * Vertical metrics of ONE line (Stage 40-E): the font content area
 * (ascent / descent of the font, independent of the text) and the ink
 * extents of this text above / below the baseline (0 for blank text).
 */
export interface TextVerticalMetrics {
  fontAscent: number;
  fontDescent: number;
  inkAscent: number;
  inkDescent: number;
}

export type TextVerticalMeasurer = (
  request: TextMeasureRequest,
) => TextVerticalMetrics | null;

/**
 * DesignNext textBoxContentInset (geometry/designs-vector.js 13-21:
 * TEXT_PAD_X 10 / TEXT_PAD_Y 6 + TEXT_BORDER 1), used by the glyph layout
 * (designs-vector-textpath.js 231-310) for the Paragraph frame.
 */
export const TEXT_PARAGRAPH_INSET = { x: 11, y: 7 } as const;

export type TextDirection = "rtl" | "ltr";

export function splitTextLines(text: string): string[] {
  return text.replace(/\r\n?/g, "\n").split("\n");
}

const RTL_CHAR = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const LTR_CHAR = /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]/;

/** First strong character decides (like dir="auto"); default rtl (Persian UI). */
export function detectTextDirection(text: string): TextDirection {
  for (const char of text) {
    if (RTL_CHAR.test(char)) return "rtl";
    if (LTR_CHAR.test(char)) return "ltr";
  }

  return "rtl";
}

export function getTextLineAdvance(fontSize: number): number {
  return fontSize * TEXT_LINE_HEIGHT;
}

/**
 * Fallback for non-DOM environments only (server render, unit tests without
 * an injected measurer). Never used in the browser once the SVG measurer is
 * installed.
 */
export const approximateTextLineMeasurer: TextLineMeasurer = ({
  text,
  fontSize,
  letterSpacing,
}) => {
  const chars = Array.from(text).length;
  return chars * fontSize * 0.55 + Math.max(0, chars) * letterSpacing;
};

/**
 * Non-DOM fallback only (server render, unit tests): a 1 em content area
 * split 0.8 / 0.2, ink = the content area. The browser installs the real
 * font metrics (svgTextMeasurer).
 */
export const approximateTextVerticalMeasurer: TextVerticalMeasurer = ({
  text,
  fontSize,
}) => {
  const blank = text.trim().length === 0;
  return {
    fontAscent: fontSize * 0.8,
    fontDescent: fontSize * 0.2,
    inkAscent: blank ? 0 : fontSize * 0.8,
    inkDescent: blank ? 0 : fontSize * 0.2,
  };
};

let measurer: TextLineMeasurer = approximateTextLineMeasurer;
let verticalMeasurer: TextVerticalMeasurer = approximateTextVerticalMeasurer;
let measurerVersion = 0;
const listeners = new Set<() => void>();

export function setTextLineMeasurer(next: TextLineMeasurer | null): void {
  measurer = next ?? approximateTextLineMeasurer;
  notifyTextMetricsChanged();
}

export function getTextLineMeasurer(): TextLineMeasurer {
  return measurer;
}

export function setTextVerticalMeasurer(
  next: TextVerticalMeasurer | null,
): void {
  verticalMeasurer = next ?? approximateTextVerticalMeasurer;
  notifyTextMetricsChanged();
}

function readVerticalMetrics(
  request: TextMeasureRequest,
  measure: TextVerticalMeasurer,
): TextVerticalMetrics {
  const value = measure(request);
  if (
    value &&
    Number.isFinite(value.fontAscent) &&
    Number.isFinite(value.fontDescent) &&
    value.fontAscent + value.fontDescent > 0
  ) {
    return {
      fontAscent: value.fontAscent,
      fontDescent: value.fontDescent,
      inkAscent: Number.isFinite(value.inkAscent) ? value.inkAscent : 0,
      inkDescent: Number.isFinite(value.inkDescent) ? value.inkDescent : 0,
    };
  }
  return approximateTextVerticalMeasurer(request) as TextVerticalMetrics;
}

/**
 * Baseline of the first line below the line top: CSS half-leading model
 * (DesignNext cssLineBaseline without padY). Negative half-leading (a font
 * taller than the line advance) is kept, exactly like CSS. The half-leading
 * above the ascent is floored to whole px like the browser's line layout
 * (Blink gives the ascent side floor(halfLeading)), so the SVG baseline
 * lands on the textarea baseline exactly (measured: without the floor the
 * two differ by the fractional part, 0.7 px for Vazir 24).
 */
export function getTextBaselineOffset(
  metrics: Pick<TextVerticalMetrics, "fontAscent" | "fontDescent">,
  lineAdvance: number,
): number {
  const halfLeading =
    (lineAdvance - (metrics.fontAscent + metrics.fontDescent)) / 2;
  return Math.floor(halfLeading) + metrics.fontAscent;
}

/** Call when fonts finish loading so derived bounds are recomputed. */
export function notifyTextMetricsChanged(): void {
  measurerVersion += 1;
  for (const listener of listeners) listener();
}

export function getTextMetricsVersion(): number {
  return measurerVersion;
}

export function subscribeTextMetrics(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Valid paragraph frame of the item, or null (Artistic / legacy item). */
export function getParagraphFrame(
  item: Partial<Pick<TextItem, "mode" | "frame">>,
): Size | null {
  if (item.mode !== "paragraph") return null;
  const frame = item.frame;
  if (
    !frame ||
    !Number.isFinite(frame.width) ||
    !Number.isFinite(frame.height) ||
    frame.width <= 0 ||
    frame.height <= 0
  ) {
    return null;
  }
  return frame;
}

export interface TextLayoutLine {
  /** Visual line text (paragraph lines keep their trailing spaces). */
  text: string;
  /** UTF-16 offset of the line in item.text (for charFills). */
  start: number;
  /** Advance width of the line without trailing spaces. */
  width: number;
  /** Line top in local units (line box of height lineAdvance). */
  y: number;
  /** Alphabetic baseline in local units (real font metrics). */
  baseline: number;
  /** Ink top / bottom of this line in local units (blank line: baseline). */
  inkTop: number;
  inkBottom: number;
  /** Own direction of the line (first strong character). */
  direction: TextDirection;
  /** Paragraph overflow: false = below the frame, not drawn. */
  visible: boolean;
}

export interface TextLayout {
  /** Visual lines (Artistic: logical lines). */
  lines: string[];
  lineWidths: number[];
  lineAdvance: number;
  /** Unscaled local box (DesignNext textBaseWidth / textBaseHeight). */
  width: number;
  height: number;
  /** Direction of the whole text (first strong character). */
  direction: TextDirection;
  mode: "artistic" | "paragraph";
  entries: TextLayoutLine[];
  /** Paragraph only: some lines do not fit in the frame. */
  overflow: boolean;
  /** Content inset (Paragraph: DesignNext 11 x 7; Artistic: 0). */
  inset: { x: number; y: number };
  /** X of the right edge every line is aligned to. */
  anchorX: number;
  /** Font content area used for the baselines. */
  fontAscent: number;
  fontDescent: number;
}

type LayoutInput = Pick<
  TextItem,
  "text" | "fontFamily" | "fontSize" | "letterSpacing"
> &
  Partial<Pick<TextItem, "mode" | "frame">>;

/** Logical lines with their UTF-16 offsets (any of \r\n, \r, \n). */
function logicalLines(text: string): { text: string; start: number }[] {
  const out: { text: string; start: number }[] = [];
  const re = /\r\n|\r|\n/g;
  let at = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    out.push({ text: text.slice(at, match.index), start: at });
    at = match.index + match[0].length;
  }
  out.push({ text: text.slice(at), start: at });
  return out;
}

const WRAP_JOIN =
  /[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06ed\u200c\u200d\s]/;

/**
 * DesignNext wrapParagraphLine: break after whitespace runs; a word wider
 * than the frame breaks at code points (marks / ZWJ / ZWNJ stay with their
 * base). Returns { text, start } with start relative to the logical line.
 */
export function wrapParagraphLine(
  line: string,
  maxWidth: number,
  widthOf: (text: string) => number,
): { text: string; start: number }[] {
  const limit = Math.max(1, Number(maxWidth) || 1);
  if (!line.length) return [{ text: "", start: 0 }];

  const trimmedWidth = (value: string) => {
    const trimmed = value.replace(/[ \t\u00a0]+$/, "");
    return trimmed.length ? widthOf(trimmed) : 0;
  };

  const tokens = (line.match(/[^\s]*\s*/g) ?? []).filter(
    (tok: string) => tok.length > 0,
  );
  const out: { text: string; start: number }[] = [];
  let cur = "";
  let curStart = 0;
  let pos = 0;
  const pushCur = (nextStart: number) => {
    out.push({ text: cur, start: curStart });
    cur = "";
    curStart = nextStart;
  };

  for (const tok of tokens) {
    if (cur && trimmedWidth(cur + tok) > limit) pushCur(pos);
    if (!cur && trimmedWidth(tok) > limit) {
      const units: string[] = [];
      for (const ch of Array.from(tok)) {
        if (units.length && WRAP_JOIN.test(ch)) units[units.length - 1] += ch;
        else units.push(ch);
      }
      let at = pos;
      for (const unit of units) {
        if (cur && trimmedWidth(cur + unit) > limit) pushCur(at);
        cur += unit;
        at += unit.length;
      }
    } else {
      cur += tok;
    }
    pos += tok.length;
  }
  if (cur || !out.length) out.push({ text: cur, start: curStart });
  return out;
}

export function layoutText(
  item: LayoutInput,
  measure: TextLineMeasurer = measurer,
  measureVertical: TextVerticalMeasurer = verticalMeasurer,
): TextLayout {
  const fontSize =
    Number.isFinite(item.fontSize) && item.fontSize > 0 ? item.fontSize : 1;
  const letterSpacing = Number.isFinite(item.letterSpacing)
    ? item.letterSpacing
    : 0;

  const widthOf = (text: string) => {
    if (text.length === 0) return 0;
    const width = measure({
      text,
      fontFamily: item.fontFamily,
      fontSize,
      letterSpacing,
    });
    return Number.isFinite(width) && width > 0 ? width : 0;
  };

  const lineAdvance = getTextLineAdvance(fontSize);
  const frame = getParagraphFrame(item);
  const inset = frame ? TEXT_PARAGRAPH_INSET : { x: 0, y: 0 };
  const wrapWidth = frame ? Math.max(1, frame.width - inset.x * 2) : 0;
  const vertical = (text: string) =>
    readVerticalMetrics(
      { text, fontFamily: item.fontFamily, fontSize, letterSpacing },
      measureVertical,
    );
  const font = vertical("");
  const baselineOffset = getTextBaselineOffset(font, lineAdvance);
  const visual: { text: string; start: number }[] = [];

  for (const logical of logicalLines(item.text)) {
    if (frame) {
      for (const part of wrapParagraphLine(logical.text, wrapWidth, widthOf)) {
        visual.push({ text: part.text, start: logical.start + part.start });
      }
    } else {
      visual.push(logical);
    }
  }

  const entries: TextLayoutLine[] = visual.map((line, index) => {
    const y = inset.y + index * lineAdvance;
    const baseline = y + baselineOffset;
    const measured = frame ? line.text.replace(/[ \t\u00a0]+$/, "") : line.text;
    const ink = measured.trim().length ? vertical(measured) : null;
    return {
      text: line.text,
      start: line.start,
      width: widthOf(measured),
      y,
      baseline,
      inkTop: ink ? baseline - ink.inkAscent : baseline,
      inkBottom: ink ? baseline + ink.inkDescent : baseline,
      direction: detectTextDirection(line.text),
      // DesignNext: a line whose top is at / below the frame bottom is hidden.
      visible: frame ? y < frame.height : true,
    };
  });

  const lineWidths = entries.map((entry) => entry.width);
  const width = frame ? frame.width : Math.max(0, ...lineWidths);

  return {
    lines: entries.map((entry) => entry.text),
    lineWidths,
    lineAdvance,
    width,
    height: frame ? frame.height : entries.length * lineAdvance,
    direction: detectTextDirection(item.text),
    mode: frame ? "paragraph" : "artistic",
    entries,
    overflow: entries.some((entry) => !entry.visible),
    inset,
    anchorX: width - inset.x,
    fontAscent: font.fontAscent,
    fontDescent: font.fontDescent,
  };
}

/**
 * Local (untransformed) geometry box of a text item, or null when the text
 * is empty (nothing to hit or select; empty text never persists).
 * Paragraph = its frame; Artistic = the line boxes (lineCount x
 * lineAdvance, the box the editor uses) united with the real ink of every
 * line, so a deep descender or a tall mark never leaves the box.
 */
export function measureTextLocalBounds(
  item: LayoutInput,
  measure: TextLineMeasurer = measurer,
  measureVertical: TextVerticalMeasurer = verticalMeasurer,
): Rect | null {
  if (item.text.trim().length === 0) return null;

  const frame = getParagraphFrame(item);
  if (frame) return { x: 0, y: 0, width: frame.width, height: frame.height };

  const layout = layoutText(item, measure, measureVertical);

  if (layout.width <= 0 || layout.height <= 0) return null;

  let top = 0;
  let bottom = layout.height;
  for (const entry of layout.entries) {
    if (entry.text.trim().length === 0) continue;
    top = Math.min(top, entry.inkTop);
    bottom = Math.max(bottom, entry.inkBottom);
  }

  return { x: 0, y: top, width: layout.width, height: bottom - top };
}

/**
 * DesignNext textScaleX / textScaleY of a Sketch text item: the stretch
 * carried by item.transform (non-proportional / Paragraph resize; a
 * proportional Artistic resize changes fontSize instead and keeps this
 * stretch, Stage E-40-F). Base size x scale = on-page size.
 */
export function getTextScale(item: Pick<TextItem, "transform">): {
  x: number;
  y: number;
} {
  const { a, b, c, d } = item.transform;
  return { x: Math.hypot(a, b), y: Math.hypot(c, d) };
}
