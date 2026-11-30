import { createStore } from "zustand/vanilla";

import type { SketchItemId } from "./Sketch.types";

// ============================================
// Types
// ============================================

export type SelectionMode = "replace" | "add" | "toggle";

export interface SelectionOptions {
  styleOwnerId?: SketchItemId | null;
  styleOwner?: "first" | "last";
  preserveStyleOwner?: boolean;
}
export interface SketchEditorState {
  selectedIds: SketchItemId[];
  selectionStyleOwnerId: SketchItemId | null;

  /**
   * شناسه ابزار فعال.
   *
   * عمداً string است تا بعداً بتوانیم
   * ابزارهای جدید را از طریق Registry
   * اضافه کنیم.
   */
  activeToolId: string;
  alignmentGuidesEnabled: boolean;
  objectSnapEnabled: boolean;
  setAlignmentGuidesEnabled: (enabled: boolean) => void;
  setObjectSnapEnabled: (enabled: boolean) => void;
  aspectRatioLocked: boolean;
  setAspectRatioLocked: (locked: boolean) => void;

  selectItems: (
    ids: SketchItemId[],
    mode?: SelectionMode,
    options?: SelectionOptions,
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
  reconcileSelection: (availableIds: readonly SketchItemId[]) => void;
}

// ============================================
// Helpers
// ============================================

function uniqueIds(ids: readonly SketchItemId[]): SketchItemId[] {
  return [...new Set(ids)];
}

function sameIds(
  a: readonly SketchItemId[],
  b: readonly SketchItemId[],
): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}
function resolveStyleOwner(
  ids: readonly SketchItemId[],
  previous: SketchItemId | null,
  options: SelectionOptions = {},
): SketchItemId | null {
  if (!ids.length) return null;

  if (options.styleOwnerId != null && ids.includes(options.styleOwnerId)) {
    return options.styleOwnerId;
  }

  if (options.styleOwner === "first") {
    return ids[0];
  }

  if (
    options.preserveStyleOwner &&
    previous !== null &&
    ids.includes(previous)
  ) {
    return previous;
  }

  return ids[ids.length - 1];
}

// ============================================
// Store Factory
// ============================================

export function createSketchEditorStore() {
  return createStore<SketchEditorState>()((set) => ({
    selectedIds: [],
    selectionStyleOwnerId: null,

    activeToolId: "select",
    alignmentGuidesEnabled: true,
    objectSnapEnabled: true,
    setAlignmentGuidesEnabled: (enabled) => set({ alignmentGuidesEnabled: enabled }),
    setObjectSnapEnabled: (enabled) => set({ objectSnapEnabled: enabled }),
    aspectRatioLocked: false,
    setAspectRatioLocked: (locked) => set({ aspectRatioLocked: locked }),

    selectItems: (ids, mode = "replace", options = {}) => {
      set((state) => {
        const incoming = uniqueIds(ids);

        let nextIds: SketchItemId[];

        switch (mode) {
          case "replace":
            nextIds = incoming;
            break;

          case "add":
            nextIds = uniqueIds([...state.selectedIds, ...incoming]);
            break;

          case "toggle": {
            const selection = new Set(state.selectedIds);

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

        const owner = resolveStyleOwner(
          nextIds,
          state.selectionStyleOwnerId,
          options,
        );

        if (
          sameIds(state.selectedIds, nextIds) &&
          state.selectionStyleOwnerId === owner
        ) {
          return state;
        }

        return {
          selectedIds: nextIds,
          selectionStyleOwnerId: owner,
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
          selectionStyleOwnerId: null,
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
        const available = new Set(availableIds);

        const nextIds = state.selectedIds.filter((id) => available.has(id));

        if (sameIds(state.selectedIds, nextIds)) {
          return state;
        }

        return {
          selectedIds: nextIds,

          selectionStyleOwnerId: resolveStyleOwner(
            nextIds,
            state.selectionStyleOwnerId,
            { preserveStyleOwner: true },
          ),
        };
      });
    },
  }));
}
