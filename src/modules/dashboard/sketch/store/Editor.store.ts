
import { createStore } from "zustand/vanilla";

import type {
    SketchItemId,
} from "./Sketch.types";

// ============================================
// Types
// ============================================

export type SelectionMode =
  | "replace"
  | "add"
  | "toggle";

export interface SketchEditorState {
  selectedIds: SketchItemId[];

  /**
   * شناسه ابزار فعال.
   *
   * عمداً string است تا بعداً بتوانیم
   * ابزارهای جدید را از طریق Registry
   * اضافه کنیم.
   */
  activeToolId: string;

  selectItems: (
    ids: SketchItemId[],
    mode?: SelectionMode
  ) => void;

  clearSelection: () => void;

  setActiveTool: (toolId: string) => void;

  /**
   * حذف شناسه‌هایی از Selection
   * که دیگر در سند وجود ندارند.
   *
   * هنگام اتصال Editor Store به
   * Document Store استفاده می‌شود.
   */
  reconcileSelection: (
    availableIds: readonly SketchItemId[]
  ) => void;
}

// ============================================
// Helpers
// ============================================

function uniqueIds(
  ids: readonly SketchItemId[]
): SketchItemId[] {
  return [...new Set(ids)];
}

function sameIds(
  a: readonly SketchItemId[],
  b: readonly SketchItemId[]
): boolean {
  return (
    a.length === b.length &&
    a.every((id, index) => id === b[index])
  );
}

// ============================================
// Store Factory
// ============================================

export function createSketchEditorStore() {
  return createStore<SketchEditorState>()(
    (set) => ({
      selectedIds: [],

      activeToolId: "select",

      selectItems: (ids, mode = "replace") => {
        set((state) => {
          const incoming = uniqueIds(ids);

          let nextIds: SketchItemId[];

          switch (mode) {
            case "replace":
              nextIds = incoming;
              break;

            case "add":
              nextIds = uniqueIds([
                ...state.selectedIds,
                ...incoming,
              ]);
              break;

            case "toggle": {
              const selection = new Set(
                state.selectedIds
              );

              for (const id of incoming) {
                if (selection.has(id)) {
                  selection.delete(id);
                } else {
                  selection.add(id);
                }
              }

              nextIds = [...selection];
              break;
            }
          }

          if (sameIds(
            state.selectedIds,
            nextIds
          )) {
            return state;
          }

          return {
            selectedIds: nextIds,
          };
        });
      },

      clearSelection: () => {
        set((state) => {
          if (state.selectedIds.length === 0) {
            return state;
          }

          return {
            selectedIds: [],
          };
        });
      },

      setActiveTool: (toolId) => {
        if (!toolId.trim()) {
          throw new Error("Invalid tool ID");
        }

        set((state) => {
          if (state.activeToolId === toolId) {
            return state;
          }

          return {
            activeToolId: toolId,
          };
        });
      },

      reconcileSelection: (availableIds) => {
        set((state) => {
          const available = new Set(
            availableIds
          );

          const nextIds = state.selectedIds
            .filter((id) => available.has(id));

          if (sameIds(
            state.selectedIds,
            nextIds
          )) {
            return state;
          }

          return {
            selectedIds: nextIds,
          };
        });
      },
    })
  );
}
