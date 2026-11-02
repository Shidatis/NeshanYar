
import { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import { createSketchEditorStore } from "@/modules/dashboard/sketch/store/Editor.store";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

  
  /**
   * Sketch Session
   *
   * ارتباط بین Document Store
   * و Editor Store را مدیریت می‌کند.
   *
   * هیچ وابستگی به React یا Canvas ندارد.
   */

  
  export function createSketchSession(
    initialDocument: SketchDocument
  ) {
    const documentStore =
      createSketchDocumentStore(initialDocument);
  
    const editorStore =
      createSketchEditorStore();
  
    /**
     * هماهنگ‌سازی انتخاب با آیتم‌های
     * موجود در سند.
     */
    const reconcileSelection = () => {
      const document =
        documentStore.getState().getDocument();
  
      const availableIds =
        document.items.map((item) => item.id);
  
      editorStore
        .getState()
        .reconcileSelection(availableIds);
    };
  
    // هماهنگ‌سازی اولیه
    reconcileSelection();
  
    /**
     * گوش‌دادن به تغییرات سند.
     *
     * با هر تغییر واقعی سند،
     * انتخاب‌های نامعتبر حذف می‌شوند.
     */
    const unsubscribe = documentStore.subscribe(
      (state, previousState) => {
        if (
          state.history.present ===
          previousState.history.present
        ) {
          return;
        }
  
        reconcileSelection();
      }
    );
  
    /**
     * آزادکردن ارتباط Storeها.
     */
    const dispose = () => {
      unsubscribe();
    };
  
    return {
      documentStore,
      editorStore,
      dispose,
    };
  }
  
  export type SketchSession =
    ReturnType<typeof createSketchSession>;
  