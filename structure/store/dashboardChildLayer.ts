import type { ReactNode } from "react";
import { create } from "zustand";

// page: لایه کامل | action: فرم/پیگیری کوتاه (موبایل: DownSheet)
export type DashboardChildLayerKind = "page" | "action";

export type DashboardChildLayerSize = "md" | "lg";

export type DashboardChildLayerRenderContext = {
  id: string;
  close: () => void;
  closeAll: () => void;
};

export type DashboardChildLayerItem = {
  id: string;
  kind?: DashboardChildLayerKind;
  size?: DashboardChildLayerSize;
  title?: string;
  // نمایش action در موبایل: sheet (پیش‌فرض) یا modal (برای تأییدها)
  mobilePresentation?: "sheet" | "modal";
  render: (ctx: DashboardChildLayerRenderContext) => ReactNode;
};

type DashboardChildLayerState = {
  stack: DashboardChildLayerItem[];
  push: (item: DashboardChildLayerItem) => void;
  pop: () => void;
  replace: (item: DashboardChildLayerItem) => void;
  clear: () => void;
  remove: (id: string) => void;
  dropActions: () => void;
};

export const useDashboardChildLayerStore = create<DashboardChildLayerState>(
  (set) => ({
    stack: [],

    push: (item) =>
      set((state) => {
        const existingIndex = state.stack.findIndex(
          (entry) => entry.id === item.id,
        );
        if (existingIndex >= 0) {
          return {
            stack: [...state.stack.slice(0, existingIndex), item],
          };
        }
        return { stack: [...state.stack, item] };
      }),

    pop: () =>
      set((state) => ({
        stack: state.stack.slice(0, -1),
      })),

    replace: (item) =>
      set((state) => {
        if (state.stack.length === 0) return { stack: [item] };
        return { stack: [...state.stack.slice(0, -1), item] };
      }),

    clear: () => set({ stack: [] }),

    remove: (id) =>
      set((state) => ({
        stack: state.stack.filter((entry) => entry.id !== id),
      })),

    dropActions: () =>
      set((state) => ({
        stack: state.stack.filter((entry) => entry.kind !== "action"),
      })),
  }),
);

export const CHILD_LAYER_SLOT_ID = "dashboard-child-layer";

export const isChildLayerMobileViewport = () =>
  typeof window !== "undefined" && window.innerWidth < 768;
