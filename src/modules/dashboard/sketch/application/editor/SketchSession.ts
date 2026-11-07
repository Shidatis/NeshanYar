import { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import { createSketchEditorStore } from "@/modules/dashboard/sketch/store/Editor.store";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import { createSelectionRotationState } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionRotationState";

/**
 * Sketch Session
 *
 * ارتباط بین Document Store
 * و Editor Store را مدیریت می‌کند.
 *
 * هیچ وابستگی به React یا Canvas ندارد.
 */

export function createSketchSession(initialDocument: SketchDocument) {
  const documentStore = createSketchDocumentStore(initialDocument);

  const editorStore = createSketchEditorStore();
  const rotationState = createSelectionRotationState();
  /**
   * هماهنگ‌سازی انتخاب با آیتم‌های
   * موجود در سند.
   */
  const reconcileSelection = () => {
    const document = documentStore.getState().getDocument();

    // Hidden items are not selectable (stage 38-R-2, A-3):
    // any document change that hides a selected item, including
    // undo/redo, prunes it here. Selection has no history.
    const availableIds = document.items
      .filter((item) => item.visible !== false)
      .map((item) => item.id);

    editorStore.getState().reconcileSelection(availableIds);
  };

  // هماهنگ‌سازی اولیه
  reconcileSelection();

  /**
   * گوش‌دادن به تغییرات سند.
   *
   * با هر تغییر واقعی سند،
   * انتخاب‌های نامعتبر حذف می‌شوند.
   */

  const unsubscribe = documentStore.subscribe((state, previousState) => {
    const before = previousState.history.present;
    const after = state.history.present;

    if (after === before) return;

    // Undo/Redo restores an existing document object.
    const restoredFromHistory =
      previousState.history.past.includes(after) ||
      previousState.history.future.includes(after);

    if (!restoredFromHistory) {
      rotationState.preserve(before, after, editorStore.getState().selectedIds);
    }

    reconcileSelection();
  });

  const unsubscribeSelection = editorStore.subscribe((state, previousState) => {
    if (state.selectedIds !== previousState.selectedIds) {
      rotationState.syncSelection(state.selectedIds);
    }
  });

  /**
   * آزادکردن ارتباط Storeها.
   */
  const dispose = () => {
    unsubscribe();
    unsubscribeSelection();
  };

  return {
    documentStore,
    editorStore,
    rotationState,
    dispose,
  };
}

export type SketchSession = ReturnType<typeof createSketchSession>;
