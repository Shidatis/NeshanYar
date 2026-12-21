import { createStore } from "zustand/vanilla";

import type { SketchDocument, SketchDocumentChange } from "../domain/documents";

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

  applyChange: (change: SketchDocumentChange, operation?: string) => void;
  undo: () => void;

  redo: () => void;

  canUndo: () => boolean;

  canRedo: () => boolean;

  /**
   * Document metadata that is not an editing step (name, display unit):
   * applied to every History snapshot so Undo/Redo never reverts it and
   * no History entry is created.
   */
  setDocumentProperties: (
    properties: Partial<Pick<SketchDocument, "name" | "displayUnit">>,
  ) => void;
  lastOperation: string | null;
  setLastOperation: (message: string) => void;
}

/**
 * ساخت یک Store مستقل برای یک سند.
 *
 * هر بار فراخوانی، نمونه جدید می‌سازد.
 */
export function createSketchDocumentStore(initialDocument: SketchDocument) {
  return createStore<SketchDocumentStore>()((set, get) => ({
    history: createDocumentHistory(initialDocument),
    lastOperation: null,

    setLastOperation: (message) => {
      set({ lastOperation: message });
    },
    getDocument: () => {
      return get().history.present;
    },

    applyChange: (change, operation) => {
      set((state) => {
        const history = commitDocumentChange(state.history, change);

        if (history === state.history) {
          return state;
        }

        return {
          history,
          lastOperation: operation ?? "طرح تغییر کرد",
        };
      });
    },

    undo: () => {
      set((state) => {
        const history = undoDocument(state.history);

        if (history === state.history) {
          return state;
        }

        return {
          history,
          lastOperation: "عملیات واگردانی شد",
        };
      });
    },

    redo: () => {
      set((state) => {
        const history = redoDocument(state.history);

        if (history === state.history) {
          return state;
        }

        return {
          history,
          lastOperation: "عملیات بازانجام شد",
        };
      });
    },

    canUndo: () => {
      return canUndo(get().history);
    },

    canRedo: () => {
      return canRedo(get().history);
    },

    setDocumentProperties: (properties) => {
      set((state) => {
        const entries = Object.entries(properties).filter(
          ([key, value]) =>
            value !== undefined &&
            state.history.present[key as "name" | "displayUnit"] !== value,
        );
        if (!entries.length) return state;
        const patch = Object.fromEntries(entries) as Partial<SketchDocument>;
        const apply = (document: SketchDocument): SketchDocument => ({
          ...document,
          ...patch,
        });
        return {
          history: {
            ...state.history,
            past: state.history.past.map(apply),
            present: apply(state.history.present),
            future: state.history.future.map(apply),
          },
        };
      });
    },
  }));
}
