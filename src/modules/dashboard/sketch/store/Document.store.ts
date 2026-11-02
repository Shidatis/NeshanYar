
import { createStore } from "zustand/vanilla";

import type {
  SketchDocument,
  SketchDocumentChange,
} from "../domain/documents";

import {
  createDocumentHistory,
  commitDocumentChange,
  undoDocument,
  redoDocument,
  canUndo,
  canRedo,
  type DocumentHistory,
} from "../application/history";

/**
 * وضعیت و عملیات Document Store.
 *
 * منبع اصلی سند:
 * history.present
 *
 * خود سند به صورت جداگانه در Store
 * نگهداری نمی‌شود.
 */
export interface SketchDocumentStore {
  history: DocumentHistory;

  getDocument: () => SketchDocument;

  applyChange: (
    change: SketchDocumentChange
  ) => void;

  undo: () => void;

  redo: () => void;

  canUndo: () => boolean;

  canRedo: () => boolean;
}

/**
 * ساخت یک Store مستقل برای یک سند.
 *
 * هر بار فراخوانی، نمونه جدید می‌سازد.
 */
export function createSketchDocumentStore(
  initialDocument: SketchDocument
) {
  return createStore<SketchDocumentStore>()(
    (set, get) => ({
      history: createDocumentHistory(initialDocument),

      getDocument: () => {
        return get().history.present;
      },

      applyChange: (change) => {
        set((state) => {
          const history = commitDocumentChange(
            state.history,
            change
          );

          if (history === state.history) {
            return state;
          }

          return { history };
        });
      },

      undo: () => {
        set((state) => {
          const history = undoDocument(state.history);

          if (history === state.history) {
            return state;
          }

          return { history };
        });
      },

      redo: () => {
        set((state) => {
          const history = redoDocument(state.history);

          if (history === state.history) {
            return state;
          }

          return { history };
        });
      },

      canUndo: () => {
        return canUndo(get().history);
      },

      canRedo: () => {
        return canRedo(get().history);
      },
    })
  );
}
