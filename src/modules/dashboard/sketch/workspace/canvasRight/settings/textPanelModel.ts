import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import {
  nextTextProperty,
  type TextPropertyTarget,
} from "@/modules/dashboard/sketch/operations/set-text-property/definition";
import { applyTextInput } from "@/modules/dashboard/sketch/application/interactions/text/textEditing";
import {
  resolveTextFontSizeInput,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

// Same module-level registry pattern as Settings and Layers.
const registry = createSketchOperationRegistry();

export type TextPropertyResult = "applied" | "noop";

/**
 * Stage 40-D: one text setting from the right panel.
 * - the text being edited: the edit-session draft changes (committed with
 *   the session as one History entry);
 * - otherwise: the "set-text-property" operation, one History entry per real
 *   change, no entry for a no-op. Selection is never changed.
 */
export function applyTextProperty(
  session: SketchSession,
  itemId: string,
  target: TextPropertyTarget,
  value: unknown,
): TextPropertyResult {
  const edit = session.textEdit?.getSnapshot();

  if (edit && edit.draft.id === itemId) {
    const next =
      target === "text"
        ? typeof value === "string"
          ? applyTextInput(edit.draft, value)
          : undefined
        : nextTextProperty(edit.draft, target, value);
    if (!next || next === edit.draft) return "noop";
    session.textEdit.update(next);
    return "applied";
  }

  const document = session.documentStore.getState().getDocument();
  const change = registry.buildChange(
    "set-text-property",
    { document, selectedIds: session.editorStore.getState().selectedIds },
    { ids: [itemId], target, value },
  );

  if (!change) return "noop";
  session.documentStore
    .getState()
    .applyChange(change, "ویژگی متن تغییر کرد");
  return "applied";
}

/**
 * Stage 40-E: Combobox onPreview for font family / size. Only the render
 * preview changes (no document, draft or History change); null clears the
 * preview of this item (list closed / value left without a choice).
 */
export function previewTextProperty(
  session: SketchSession,
  itemId: string,
  target: "font-family" | "font-size",
  value: string | number | null,
): void {
  const preview = session.textPreview;
  if (!preview) return;
  const current = preview.get();

  if (value === null || value === "") {
    if (current?.id === itemId) preview.set(null);
    return;
  }

  if (target === "font-size") {
    // Same rule as the commit (Artistic / Paragraph); invalid => no preview.
    const edit = session.textEdit?.getSnapshot();
    const item: TextItem | undefined =
      edit && edit.draft.id === itemId
        ? edit.draft
        : (session.documentStore
            .getState()
            .getDocument()
            .items.find(
              (candidate): candidate is TextItem =>
                candidate.id === itemId && candidate.type === "text",
            ) ?? undefined);
    const fontSize = resolveTextFontSizeInput(item ?? {}, value);
    if (fontSize === null) {
      if (current?.id === itemId) preview.set(null);
      return;
    }
    preview.set({ id: itemId, fontSize });
    return;
  }

  preview.set({ id: itemId, fontFamily: String(value) });
}

/** Clears any preview of this item (commit, unmount, selection change). */
export function clearTextPropertyPreview(session: SketchSession, itemId: string): void {
  if (session.textPreview?.get()?.id === itemId) session.textPreview.set(null);
}
