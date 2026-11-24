/**
 * Text placement / editing model (Stage 40-B, 40-D). Pure: no React/DOM.
 *
 * DesignNext contract (read-only reference):
 * - core/designs-selection.js beginTextCreate / finishTextCreate (359-440):
 *   with the text tool a press that moves |dx| + |dy| > 4 client px and spans
 *   at least 8 x 8 canvas units creates a Paragraph frame from the drag
 *   bounds (font size 12); anything else creates Artistic text at the press
 *   point (font size 24); edit mode starts at once;
 * - Enter inserts a newline (render/designs-chrome.js textarea, no Enter
 *   handler); Escape leaves edit mode keeping the text
 *   (tools/designs-keyboard.js 145-150); the text tool stays active
 *   (tools/designs-tools.js setTool / finishTextCreate);
 * - typing remaps charFills (designs-chrome.js input -> remapCharFills).
 * Sketch differences: Ctrl/Cmd+Enter also commits; IME composition never
 * commits; empty text never persists (DesignNext keeps an empty box).
 */

import type {
  Point,
  Rect,
  SketchDocument,
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import type { CreateItemToolDefinition } from "@/modules/dashboard/sketch/registry/ToolRegistry.types";
import { remapCharFills } from "@/modules/dashboard/sketch/domain/text/charFills";
import {
  TEXT_CREATE_DRAG_THRESHOLD_CSS_PX,
  TEXT_PARAGRAPH_MIN_SIZE,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type { TextEditSnapshot } from "./textEditSession";
import { createDefaultTextAppearance } from "@/modules/dashboard/sketch/items/defaultTextAppearance";

export type TextDraftItem = Extract<SketchItem, { type: "text" }>;

export interface TextEditorKeyInput {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  isComposing?: boolean;
  keyCode?: number;
}

/** "commit" = leave edit mode (commit non-empty text, discard empty). */
export type TextEditorKeyAction = "commit" | null;

export function isImeComposing(input: TextEditorKeyInput): boolean {
  return input.isComposing === true || input.keyCode === 229;
}

export function resolveTextEditorKey(
  input: TextEditorKeyInput,
): TextEditorKeyAction {
  if (isImeComposing(input)) return null;

  if (input.key === "Escape") return "commit";

  if (input.key === "Enter" && (input.ctrlKey || input.metaKey)) {
    return "commit";
  }

  // Plain Enter = newline (DesignNext), everything else = typing.
  return null;
}

/**
 * Creates the (uncommitted) Artistic draft at the click point. Font family
 * comes from the text item definition (Tool Registry); size = DesignNext
 * ARTISTIC_CLICK_FONT_SIZE.
 */
const MIN_VISIBLE_TEXT_SIZE = 16;

export function resolveInitialTextFontSize(
  defaultFontSize: number,
  zoom: number,
): number {
  if (!Number.isFinite(zoom) || zoom <= 0) {
    return defaultFontSize;
  }

  return Math.max(defaultFontSize, Math.ceil(MIN_VISIBLE_TEXT_SIZE / zoom));
}

export function createTextDraft(
  tool: CreateItemToolDefinition,
  id: string,
  point: Point,
): TextDraftItem | null {
  if (
    tool.itemType !== "text" ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y) ||
    !id.trim()
  ) {
    return null;
  }

  const item = tool.createItem({ id, center: { ...point } });

  if (item.type !== "text" || item.id !== id) return null;

  return {
    ...item,
    mode: "artistic",
    text: "",

    ...createDefaultTextAppearance("artistic"),

    frame: null,

    transform: {
      ...item.transform,
      e: point.x,
      f: point.y,
    },
  };
}

/** Paragraph draft: fixed frame from the drag bounds (DesignNext size 12). */
export function createParagraphDraft(
  tool: CreateItemToolDefinition,
  id: string,
  rect: Rect,
): TextDraftItem | null {
  if (
    !Number.isFinite(rect.x) ||
    !Number.isFinite(rect.y) ||
    !(rect.width > 0) ||
    !(rect.height > 0)
  ) {
    return null;
  }
  const draft = createTextDraft(tool, id, { x: rect.x, y: rect.y });
  if (!draft) return null;
  return {
    ...draft,

    mode: "paragraph",

    ...createDefaultTextAppearance("paragraph"),

    frame: {
      width: Math.max(TEXT_PARAGRAPH_MIN_SIZE, rect.width),
      height: Math.max(TEXT_PARAGRAPH_MIN_SIZE, rect.height),
    },
  };
}

export type TextCreateDecision =
  { kind: "artistic"; point: Point } | { kind: "paragraph"; rect: Rect };

/**
 * DesignNext finishTextCreate: moved = |dx| + |dy| > 4 CSS px (zoom
 * independent), paragraph only when moved and the frame is >= 8 x 8
 * document units; otherwise Artistic at the PRESS point.
 */
export function resolveTextCreate(
  start: Point,
  end: Point,
  documentUnitsPerCssPixel = 1,
): TextCreateDecision {
  const units =
    Number.isFinite(documentUnitsPerCssPixel) && documentUnitsPerCssPixel > 0
      ? documentUnitsPerCssPixel
      : 1;
  const valid = Number.isFinite(end.x) && Number.isFinite(end.y);
  const dx = valid ? end.x - start.x : 0;
  const dy = valid ? end.y - start.y : 0;
  const moved =
    Math.abs(dx) + Math.abs(dy) > TEXT_CREATE_DRAG_THRESHOLD_CSS_PX * units;
  const width = Math.abs(dx);
  const height = Math.abs(dy);

  if (
    moved &&
    width >= TEXT_PARAGRAPH_MIN_SIZE &&
    height >= TEXT_PARAGRAPH_MIN_SIZE
  ) {
    return {
      kind: "paragraph",
      rect: {
        x: Math.min(start.x, end.x),
        y: Math.min(start.y, end.y),
        width,
        height,
      },
    };
  }
  return { kind: "artistic", point: { ...start } };
}

/**
 * Tool used with the EXISTING shape-draw pointer controller for the text
 * press/drag (ownership + drag preview only). It turns the drag bounds into
 * an empty Paragraph frame; the workspace decides click vs drag with
 * resolveTextCreate and never commits this item directly.
 */
export function createTextFrameTool(
  tool: CreateItemToolDefinition,
): CreateItemToolDefinition {
  return {
    id: tool.id,
    label: tool.label,
    kind: "create-item",
    cursor: tool.cursor,
    itemType: "text",
    createItem: ({ id, center, size }) => {
      const width = size?.width ?? 1;
      const height = size?.height ?? 1;
      const draft = createParagraphDraft(tool, id, {
        x: center.x - width / 2,
        y: center.y - height / 2,
        width,
        height,
      });
      return draft ?? tool.createItem({ id, center });
    },
  };
}

/**
 * Keeps the click point as the Artistic text anchor while typing: LTR text
 * starts at the anchor (box top-left), RTL text ends at it (box top-right).
 * The draft transform is a pure translation (created from identity).
 */
export function anchorTextDraft(
  draft: TextDraftItem,
  anchor: Point,
  layout: { width: number; direction: "rtl" | "ltr" },
): TextDraftItem {
  const e = layout.direction === "rtl" ? anchor.x - layout.width : anchor.x;

  if (draft.transform.e === e && draft.transform.f === anchor.y) return draft;

  return { ...draft, transform: { ...draft.transform, e, f: anchor.y } };
}

export function isTextDraftEmpty(draft: Pick<TextDraftItem, "text">): boolean {
  return draft.text.trim().length === 0;
}

/** Typing: new content + DesignNext charFills remap. */
export function applyTextInput(
  draft: TextDraftItem,
  text: string,
): TextDraftItem {
  if (text === draft.text) return draft;
  return {
    ...draft,
    text,
    charFills: remapCharFills(draft.text, draft.charFills, text, draft.fill),
  };
}

/** One History entry (add) for a non-empty draft; null = nothing to commit. */
export function resolveTextCommit(
  draft: TextDraftItem | null,
): { change: SketchDocumentChange; itemId: string } | null {
  if (!draft || isTextDraftEmpty(draft)) return null;

  return {
    itemId: draft.id,
    change: {
      add: [{ item: cleanTextItem(draft) }],
    },
  };
}

/** Drops empty optional fields so old documents keep their shape. */
function cleanTextItem(item: TextDraftItem): TextDraftItem {
  const next: TextDraftItem = { ...item, transform: { ...item.transform } };
  if (next.mode !== "paragraph" || !next.frame) delete next.frame;
  if (!Array.isArray(next.charFills)) delete next.charFills;
  return next;
}

function sameCharFills(
  a: readonly (string | null)[] | null | undefined,
  b: readonly (string | null)[] | null | undefined,
): boolean {
  const left = Array.isArray(a) ? a : null;
  const right = Array.isArray(b) ? b : null;
  if (left === null || right === null) return left === right;
  return left.length === right.length && left.every((v, i) => v === right[i]);
}

function sameStroke(a: TextDraftItem["stroke"], b: TextDraftItem["stroke"]) {
  if (a === null || b === null) return a === b;
  return (
    a.color === b.color &&
    a.width === b.width &&
    a.join === b.join &&
    a.miterLimit === b.miterLimit &&
    a.position === b.position &&
    a.mode === b.mode
  );
}

/** Content / style equality of two versions of the same text item. */
export function sameTextContent(a: TextDraftItem, b: TextDraftItem): boolean {
  return (
    a.text === b.text &&
    a.fontFamily === b.fontFamily &&
    a.fontSize === b.fontSize &&
    a.letterSpacing === b.letterSpacing &&
    a.fill === b.fill &&
    sameStroke(a.stroke, b.stroke) &&
    sameCharFills(a.charFills, b.charFills) &&
    a.mode === b.mode &&
    (a.frame?.width ?? null) === (b.frame?.width ?? null) &&
    (a.frame?.height ?? null) === (b.frame?.height ?? null)
  );
}

export type TextEditCommit =
  | { kind: "add" | "update"; itemId: string; change: SketchDocumentChange }
  | { kind: "remove"; itemId: string; change: SketchDocumentChange };

/**
 * Commit of one edit session as ONE document change:
 * - new text: add when non-empty, nothing when empty;
 * - existing text: update when content/style changed (the document version
 *   keeps its current transform, name and visibility), remove when emptied,
 *   nothing when unchanged or when the item no longer exists.
 */
export function resolveTextEditCommit(
  snapshot: TextEditSnapshot | null,
  document: SketchDocument,
): TextEditCommit | null {
  if (!snapshot) return null;
  const { draft, baseId } = snapshot;

  if (baseId === null) {
    const commit = resolveTextCommit(draft);
    return commit ? { kind: "add", ...commit } : null;
  }

  const current = document.items.find((item) => item.id === baseId);
  if (!current || current.type !== "text") return null;

  if (isTextDraftEmpty(draft)) {
    return { kind: "remove", itemId: baseId, change: { remove: [baseId] } };
  }

  if (sameTextContent(current, draft)) return null;

  const next = cleanTextItem({
    ...current,
    text: draft.text,
    fontFamily: draft.fontFamily,
    fontSize: draft.fontSize,
    letterSpacing: draft.letterSpacing,
    fill: draft.fill,
    stroke: draft.stroke,
    charFills: draft.charFills ?? null,
    mode: draft.mode,
    frame: draft.frame ?? null,
  });
  return { kind: "update", itemId: baseId, change: { update: [next] } };
}
