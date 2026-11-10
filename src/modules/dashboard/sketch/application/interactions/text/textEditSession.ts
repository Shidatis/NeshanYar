/**
 * Text edit session (Stage 40-D), owned by the SketchSession like the
 * rotation state. Holds the ONE text being edited:
 *
 * - `draft`: the working copy (new text, or a copy of an existing item);
 *   never written to the document while typing;
 * - `baseId`: id of the existing item being edited, null for new text;
 * - `range`: last textarea selection (DesignNext rememberTextSelection), kept
 *   while the color panel / palette has the focus.
 *
 * The document stays the source of truth: the workspace commits the session
 * as ONE change (add / update / remove) through Document.store, so one edit
 * session = one History entry (DesignNext coalesces the typing of one session
 * into one undo step: designs-chrome.js pushHistory("text:" + id)).
 * No React / DOM dependency.
 */

import type { TextRange } from "@/modules/dashboard/sketch/domain/text/charFills";
import type { TextItem } from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";

export interface TextEditSnapshot {
  readonly draft: TextItem;
  readonly baseId: string | null;
  readonly range: TextRange | null;
}

export function createTextEditSession() {
  let snapshot: TextEditSnapshot | null = null;
  const listeners = new Set<() => void>();

  const publish = (next: TextEditSnapshot | null) => {
    if (next === snapshot) return;
    snapshot = next;
    for (const listener of listeners) listener();
  };

  return {
    getSnapshot: (): TextEditSnapshot | null => snapshot,

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** Starts editing (replaces nothing: call end() first). */
    begin(draft: TextItem, baseId: string | null): boolean {
      if (snapshot !== null) return false;
      publish({ draft, baseId, range: null });
      return true;
    },

    /** Replaces the working copy (same id only). */
    update(draft: TextItem): boolean {
      if (!snapshot || snapshot.draft.id !== draft.id) return false;
      if (snapshot.draft === draft) return false;
      publish({ ...snapshot, draft });
      return true;
    },

    setRange(range: TextRange | null): void {
      if (!snapshot) return;
      const current = snapshot.range;
      if (
        (current === null && range === null) ||
        (current && range && current.start === range.start && current.end === range.end)
      ) {
        return;
      }
      publish({ ...snapshot, range: range ? { ...range } : null });
    },

    isEditing(id?: string): boolean {
      return snapshot !== null && (id === undefined || snapshot.draft.id === id);
    },

    /** Ends the session and returns its last state (consumed once). */
    end(): TextEditSnapshot | null {
      const last = snapshot;
      publish(null);
      return last;
    },
  };
}

export type TextEditSession = ReturnType<typeof createTextEditSession>;

/**
 * Stage 40-E: transient font family / size preview of ONE text item, fed
 * by the panel Comboboxes' onPreview (hover / keyboard focus / typed size).
 * Render-only, like the workspace's previewDocument for move / resize:
 * never written to the document or the edit draft, so it creates no
 * History; onPreview(null) (list closed without a choice) clears it and the
 * committed value shows again. Committing goes through applyTextProperty.
 */
export interface TextPropertyPreview {
  readonly id: string;
  readonly fontFamily?: string;
  readonly fontSize?: number;
}

export function createTextPropertyPreview() {
  let value: TextPropertyPreview | null = null;
  const listeners = new Set<() => void>();

  return {
    get: (): TextPropertyPreview | null => value,

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    set(next: TextPropertyPreview | null): void {
      if (
        next === value ||
        (next &&
          value &&
          next.id === value.id &&
          next.fontFamily === value.fontFamily &&
          next.fontSize === value.fontSize)
      ) {
        return;
      }
      value = next;
      for (const listener of listeners) listener();
    },
  };
}

export type TextPropertyPreviewState = ReturnType<typeof createTextPropertyPreview>;

/** The item as it is rendered while a preview targets it. */
export function applyTextPropertyPreview<T extends TextItem>(
  item: T,
  preview: TextPropertyPreview | null,
): T {
  if (!preview || preview.id !== item.id) return item;
  const fontFamily = preview.fontFamily ?? item.fontFamily;
  const fontSize = preview.fontSize ?? item.fontSize;
  if (fontFamily === item.fontFamily && fontSize === item.fontSize) return item;
  return { ...item, fontFamily, fontSize };
}

/** Render document with the preview applied (same object when unchanged). */
export function withTextPropertyPreview(
  document: SketchDocument,
  preview: TextPropertyPreview | null,
): SketchDocument {
  if (!preview) return document;
  let changed = false;
  const items = document.items.map((item) => {
    if (item.type !== "text" || item.id !== preview.id) return item;
    const next = applyTextPropertyPreview(item, preview);
    if (next !== item) changed = true;
    return next;
  });
  return changed ? { ...document, items } : document;
}
