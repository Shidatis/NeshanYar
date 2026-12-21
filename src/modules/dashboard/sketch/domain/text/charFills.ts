/**
 * Per-character fill of Sketch text (Stage 40-D).
 *
 * Port of DesignNext render/designs-textlayout.js (read-only reference):
 * hasMultiFill / collapseCharFillsIfUniform / ensureCharFills /
 * remapCharFills / getActiveFillForPanel (31-125) and applyFillFromPanel
 * (704-727).
 *
 * Contract (same as DesignNext):
 * - `charFills` has one entry per UTF-16 code unit of `text`; an entry
 *   without a color uses the item `fill`;
 * - null / absent = uniform text, painted with `fill`;
 * - a uniform array collapses to null (fill = that color);
 * - typing keeps the colors of the unchanged prefix and suffix, inserted
 *   characters get the current item fill;
 * - a fill with a saved range colors only that range and also becomes the
 *   item fill (DesignNext sets box.fill = hex), without a range it recolors
 *   the whole item and clears charFills.
 *
 * Rendering colors a whole grapheme cluster with the fill of its FIRST code
 * unit (DesignNext glyph engine: one color per cluster), so a base letter and
 * its marks / ZWNJ / ZWJ are never split. Pure: no React / DOM.
 */

export type CharFills = (string | null)[];

export interface TextRange {
  start: number;
  end: number;
}

const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function normalizeFill(value: string | null | undefined): string | null {
  if (typeof value !== "string" || value === "") return null;
  if (!HEX.test(value)) return value;
  const hex = value.toLowerCase();
  return hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
}

function resolved(entry: string | null | undefined, fill: string | null) {
  return normalizeFill(entry) ?? normalizeFill(fill);
}

/** True when at least two characters resolve to different colors. */
export function hasMultiFill(
  charFills: readonly (string | null)[] | null | undefined,
  fill: string | null,
): boolean {
  if (!Array.isArray(charFills) || charFills.length === 0) return false;
  const first = resolved(charFills[0], fill);
  return charFills.some((entry) => resolved(entry, fill) !== first);
}

/** Uniform (or empty) => null; otherwise a normalized copy. */
export function collapseCharFills(
  charFills: readonly (string | null)[] | null | undefined,
  fill: string | null,
): { charFills: CharFills | null; fill: string | null } {
  if (!Array.isArray(charFills) || charFills.length === 0) {
    return { charFills: null, fill };
  }
  if (!hasMultiFill(charFills, fill)) {
    return { charFills: null, fill: resolved(charFills[0], fill) };
  }
  return { charFills: charFills.map((entry) => resolved(entry, fill)), fill };
}

/** Array of exactly text.length entries (missing => item fill). */
export function ensureCharFills(
  text: string,
  charFills: readonly (string | null)[] | null | undefined,
  fill: string | null,
): CharFills {
  const next: CharFills = [];
  for (let i = 0; i < text.length; i++) {
    next.push(resolved(Array.isArray(charFills) ? charFills[i] : null, fill));
  }
  return next;
}

const isHighSurrogate = (code: number) => code >= 0xd800 && code <= 0xdbff;
const isLowSurrogate = (code: number) => code >= 0xdc00 && code <= 0xdfff;

/**
 * DesignNext remapCharFills: common prefix / suffix keep their colors,
 * inserted code units get `defaultFill`; uniform result => null.
 * Prefix / suffix never split a surrogate pair.
 */
export function remapCharFills(
  oldText: string,
  oldFills: readonly (string | null)[] | null | undefined,
  newText: string,
  defaultFill: string | null,
): CharFills | null {
  if (!Array.isArray(oldFills)) return null;

  const fallback = normalizeFill(defaultFill);
  let prefix = 0;
  while (
    prefix < oldText.length &&
    prefix < newText.length &&
    oldText.charCodeAt(prefix) === newText.charCodeAt(prefix)
  ) {
    prefix++;
  }
  if (prefix > 0 && isHighSurrogate(oldText.charCodeAt(prefix - 1))) prefix--;

  let suffix = 0;
  while (
    suffix < oldText.length - prefix &&
    suffix < newText.length - prefix &&
    oldText.charCodeAt(oldText.length - 1 - suffix) ===
      newText.charCodeAt(newText.length - 1 - suffix)
  ) {
    suffix++;
  }
  if (suffix > 0 && isLowSurrogate(newText.charCodeAt(newText.length - suffix))) {
    suffix--;
  }

  const result: CharFills = [];
  for (let i = 0; i < prefix; i++) result.push(resolved(oldFills[i], fallback));
  for (let i = prefix; i < newText.length - suffix; i++) result.push(fallback);
  for (let i = 0; i < suffix; i++) {
    result.push(resolved(oldFills[oldText.length - suffix + i], fallback));
  }

  if (result.length === 0) return null;
  const first = result[0];
  return result.every((entry) => entry === first) ? null : result;
}

/** Normalized, ordered, clamped range; null when collapsed / empty. */
export function normalizeTextRange(
  range: TextRange | null | undefined,
  textLength: number,
): TextRange | null {
  if (!range) return null;
  const a = Math.max(0, Math.min(textLength, Math.floor(range.start)));
  const b = Math.max(0, Math.min(textLength, Math.floor(range.end)));
  if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) return null;
  return { start: Math.min(a, b), end: Math.max(a, b) };
}

/**
 * DesignNext applyFillFromPanel. Returns the next { fill, charFills }.
 * `color === null` ("no color") always applies to the whole item.
 */
export function applyFillToText(
  text: string,
  charFills: readonly (string | null)[] | null | undefined,
  fill: string | null,
  color: string | null,
  range: TextRange | null | undefined,
): { fill: string | null; charFills: CharFills | null } {
  const hex = normalizeFill(color);
  const r = normalizeTextRange(range, text.length);

  if (hex !== null && r) {
    const next = ensureCharFills(text, charFills, fill);
    for (let i = r.start; i < r.end; i++) next[i] = hex;
    const collapsed = collapseCharFills(next, hex);
    return { fill: hex, charFills: collapsed.charFills };
  }

  return { fill: hex === null ? null : hex, charFills: null };
}

/** DesignNext getActiveFillForPanel: color at range start, else the fill. */
export function getActiveTextFill(
  text: string,
  charFills: readonly (string | null)[] | null | undefined,
  fill: string | null,
  range: TextRange | null | undefined,
): string | null {
  const r = normalizeTextRange(range, text.length);
  if (r && Array.isArray(charFills)) {
    const i = Math.min(r.start, Math.max(0, text.length - 1));
    const entry = normalizeFill(charFills[i]);
    if (entry) return entry;
  }
  return fill;
}

type Segmenter = { segment(input: string): Iterable<{ index: number; segment: string }> };

function getGraphemeSegmenter(): Segmenter | null {
  const Ctor = (Intl as unknown as { Segmenter?: new (l?: string, o?: object) => Segmenter }).Segmenter;
  return Ctor ? new Ctor(undefined, { granularity: "grapheme" }) : null;
}

const JOIN_WITH_PREVIOUS = /[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06ed\u200c\u200d]/;

/** Grapheme clusters as [start, end) UTF-16 offsets (fallback = DesignNext unit rule). */
export function textClusters(text: string): TextRange[] {
  const out: TextRange[] = [];
  const segmenter = getGraphemeSegmenter();
  if (segmenter) {
    for (const { index, segment } of segmenter.segment(text)) {
      out.push({ start: index, end: index + segment.length });
    }
    return out;
  }
  let at = 0;
  for (const ch of Array.from(text)) {
    if (out.length > 0 && JOIN_WITH_PREVIOUS.test(ch)) {
      out[out.length - 1].end += ch.length;
    } else {
      out.push({ start: at, end: at + ch.length });
    }
    at += ch.length;
  }
  return out;
}

export interface FillRun {
  text: string;
  /** UTF-16 offset of the run in the line. */
  start: number;
  fill: string | null;
}

/**
 * Same-color runs of `line` (which starts at `lineStart` in the full text).
 * Each cluster takes the fill of its first code unit.
 */
export function buildFillRuns(
  line: string,
  lineStart: number,
  charFills: readonly (string | null)[] | null | undefined,
  fill: string | null,
): FillRun[] {
  if (!Array.isArray(charFills) || line.length === 0) {
    return [{ text: line, start: 0, fill }];
  }
  const runs: FillRun[] = [];
  for (const cluster of textClusters(line)) {
    const color = resolved(charFills[lineStart + cluster.start], fill);
    const last = runs[runs.length - 1];
    const piece = line.slice(cluster.start, cluster.end);
    if (last && last.fill === color) last.text += piece;
    else runs.push({ text: piece, start: cluster.start, fill: color });
  }
  return runs;
}
