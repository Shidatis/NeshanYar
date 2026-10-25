
import { create } from "zustand";

import type {
  SketchItem,
  SketchTool,
} from "./Sketch.types";

// پیش‌نمایش موقت تنظیمات متن
export type SketchTextPreview = {
  itemId: string;
  fontSize?: number;
  fontFamily?: string;
};

type SketchStore = {
  // اطلاعات سند
  items: SketchItem[];
  initialItems: Record<string, SketchItem>;

  // انتخاب و ابزار فعال
  selectedIds: string[];
  activeTool: SketchTool;

  // پیش‌نمایش موقت متن
  textPreview: SketchTextPreview | null;

  // مدیریت آیتم‌ها
  setItems: (items: SketchItem[]) => void;
  addItem: (item: SketchItem) => void;

  updateItem: (
    id: string,
    updater: (item: SketchItem) => SketchItem
  ) => void;

  // مدیریت انتخاب
  setSelectedIds: (ids: string[]) => void;
  clearSelection: () => void;

  // مدیریت ابزار
  setActiveTool: (tool: SketchTool) => void;

  // مدیریت پیش‌نمایش
  setTextPreview: (
    preview: SketchTextPreview | null
  ) => void;

  // بازنشانی
  resetSelectedItem: () => void;
};

export const useSketchStore = create<SketchStore>(
  (set) => ({
    // =========================
    // Initial State
    // =========================

    items: [],
    initialItems: {},
    selectedIds: [],
    activeTool: "select",
    textPreview: null,

    // =========================
    // Document Actions
    // =========================

    setItems: (items) =>
      set({
        items: structuredClone(items),

        initialItems: Object.fromEntries(
          items.map((item) => [
            item.id,
            structuredClone(item),
          ])
        ),

        selectedIds: [],
        textPreview: null,
      }),

    addItem: (item) =>
      set((state) => {
        // جلوگیری از شناسه تکراری
        if (
          state.items.some(
            (existing) => existing.id === item.id
          )
        ) {
          return state;
        }

        return {
          items: [
            ...state.items,
            structuredClone(item),
          ],

          initialItems: {
            ...state.initialItems,
            [item.id]: structuredClone(item),
          },
        };
      }),

    updateItem: (id, updater) =>
      set((state) => ({
        items: state.items.map(
          (item): SketchItem => {
            if (item.id !== id) {
              return item;
            }

            const updated = updater(
              structuredClone(item)
            );

            // جلوگیری از تغییر نوع یا شناسه
            if (
              updated.id !== item.id ||
              updated.type !== item.type
            ) {
              return item;
            }

            return updated;
          }
        ),
      })),

    // =========================
    // Selection Actions
    // =========================

    setSelectedIds: (ids) =>
      set((state) => ({
        selectedIds: [
          ...new Set(ids),
        ].filter((id) =>
          state.items.some(
            (item) => item.id === id
          )
        ),

        // پاک شدن پیش‌نمایش هنگام انتخاب
        textPreview: null,
      })),

    clearSelection: () =>
      set({
        selectedIds: [],
        textPreview: null,
      }),

    // =========================
    // Tool Actions
    // =========================

    setActiveTool: (tool) =>
      set({
        activeTool: tool,
        textPreview: null,
      }),

    // =========================
    // Preview Actions
    // =========================

    setTextPreview: (preview) =>
      set({
        textPreview: preview,
      }),

    // =========================
    // Reset Actions
    // =========================

    resetSelectedItem: () =>
      set((state) => {
        if (state.selectedIds.length !== 1) {
          return state;
        }

        const selectedId = state.selectedIds[0];

        const initialItem =
          state.initialItems[selectedId];

        if (!initialItem) {
          return state;
        }

        return {
          items: state.items.map((item) =>
            item.id === selectedId
              ? structuredClone(initialItem)
              : item
          ),

          textPreview: null,
        };
      }),
  })
);
