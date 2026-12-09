import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { remapCharFills } from "@/modules/dashboard/sketch/domain/text/charFills";
import {
  clampTextLetterSpacing,
  resolveTextFontSizeInput,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

/**
 * Text settings of the right panel (Stage 40-D).
 *
 * DesignNext reference (read-only): ui/designs-panels.js applies font family
 * (describeFont), clampFontSize(6..200) and stroke to the selected text, then
 * fitBoxToText (artistic box follows the content; paragraph frame stays);
 * render/designs-chrome.js input handler remaps charFills on a text change.
 * Stage E-40-F: Artistic font size = any valid typed size
 * (normalizeTextFontSize, invalid => no change, never clamped); Paragraph
 * keeps the previous 6..1000 rule. Only fontSize changes (no transform),
 * so the box is re-measured from the real metrics at the same position /
 * rotation. A proportional Artistic resize also writes fontSize
 * (operations/resize-selection); a non-proportional one writes only the
 * transform.
 */
export type TextPropertyTarget =
  | "font-family"
  | "font-size"
  | "letter-spacing"
  | "text";

export type SetTextPropertyPayload =
  | { ids: string[]; target: "font-family"; value: string }
  | { ids: string[]; target: "font-size"; value: number }
  | { ids: string[]; target: "letter-spacing"; value: number }
  | { ids: string[]; target: "text"; value: string };

/**
 * Next item for one text property, or undefined when nothing changes /
 * the value is invalid. Pure; never mutates `item`. Also used for the
 * uncommitted edit-session draft.
 */
export function nextTextProperty(
  item: TextItem,
  target: TextPropertyTarget,
  value: unknown,
): TextItem | undefined {
  switch (target) {
    case "font-family": {
      if (typeof value !== "string") return undefined;
      const family = value.trim();
      if (!family || family === item.fontFamily) return undefined;
      return { ...item, fontFamily: family };
    }
    case "font-size": {
      const size = resolveTextFontSizeInput(item, value);
      if (size === null || size === item.fontSize) return undefined;
      return { ...item, fontSize: size };
    }
    case "letter-spacing": {
      const spacing = clampTextLetterSpacing(value);
      if (spacing === null || spacing === item.letterSpacing) return undefined;
      return { ...item, letterSpacing: spacing };
    }
    case "text": {
      // Drafts may be empty; committing empty content removes the item.
      if (typeof value !== "string") return undefined;
      if (value === item.text) return undefined;
      return {
        ...item,
        text: value,
        charFills: remapCharFills(item.text, item.charFills, value, item.fill),
      };
    }
    default:
      return undefined;
  }
}

const TARGETS: readonly TextPropertyTarget[] = [
  "font-family",
  "font-size",
  "letter-spacing",
  "text",
];

function parsePayload(payload: unknown): SetTextPropertyPayload | null {
  if (!payload || typeof payload !== "object") return null;
  const { ids, target, value } = payload as {
    ids?: unknown;
    target?: unknown;
    value?: unknown;
  };
  if (!Array.isArray(ids) || ids.length === 0) return null;
  if (!ids.every((id) => typeof id === "string" && id.trim() !== "")) return null;
  if (new Set(ids).size !== ids.length) return null;
  if (!TARGETS.includes(target as TextPropertyTarget)) return null;
  return { ids: ids as string[], target, value } as SetTextPropertyPayload;
}

function buildUpdates(
  context: OperationContext,
  payload: unknown,
): SketchItem[] | null {
  const data = parsePayload(payload);
  if (!data) return null;

  const byId = new Map(context.document.items.map((i) => [i.id, i] as const));
  const targets: TextItem[] = [];

  // Atomic: any missing / hidden / non-text item rejects the batch.
  for (const id of data.ids) {
    const item = byId.get(id);
    if (!item || item.visible === false || item.type !== "text") return null;
    targets.push(item);
  }

  const updates: SketchItem[] = [];
  for (const item of targets) {
    const next = nextTextProperty(item, data.target, data.value);
    if (next) updates.push(next);
  }
  return updates;
}

/**
 * Font family / font size / letter spacing / content of one or more text
 * items in one atomic change (one History entry). No-op => null.
 */
export const setTextPropertyOperation: OperationDefinition = {
  id: "set-text-property",
  label: "Set Text Property",

  canExecute(context, payload) {
    const updates = buildUpdates(context, payload);
    return updates !== null && updates.length > 0;
  },

  buildChange(context, payload): SketchDocumentChange | null {
    const updates = buildUpdates(context, payload);
    if (!updates || updates.length === 0) return null;
    const data = parsePayload(payload);
    if (data?.target === "text" && typeof data.value === "string" && !data.value.trim()) {
      return { remove: updates.map(item => item.id) };
    }
    return { update: updates };
  },
};
