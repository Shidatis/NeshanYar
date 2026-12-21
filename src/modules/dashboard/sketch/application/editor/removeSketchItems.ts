import { deleteSelectionOperation } from "../../operations/delete-selection/definition";
import type { SketchSession } from "./SketchSession";

export function removeSketchItems(
  session: SketchSession,
  scope: "selection" | "page",
  clearPreview: () => void,
): boolean {
  if (scope === "selection" && session.textEdit.isEditing()) return false;
  const store = session.documentStore.getState();
  const document = store.getDocument();
  const selectedIds =
    scope === "page"
      ? document.items.map((item) => item.id)
      : session.editorStore.getState().selectedIds;
  const change = deleteSelectionOperation.buildChange({
    document,
    selectedIds,
  });
  if (!change) return false;

  // End editing before publishing the document/selection updates. Neither a
  // draft of existing text nor a new text draft should commit on teardown.
  if (scope === "page") session.textEdit.end();
  session.textPreview.set(null);
  clearPreview();
  store.applyChange(
    change,
    scope === "page" ? "صفحه پاکسازی شد" : "اشکال انتخاب‌شده حذف شدند",
  );
  session.editorStore.getState().clearSelection();
  return true;
}
