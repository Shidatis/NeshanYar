import { create, useStore, StoreApi } from "zustand";

interface ViewState<T = any> {
  data: T | null;
  state: "list" | "detail" | "form" | "export" | "other";
  setState: (
    nextState: "list" | "detail" | "form" | "export" | "other",
    data: T | null,
  ) => void;
}

const stores = new Map<string, StoreApi<ViewState>>();

export const useViewState = <T = any>(viewId: string) => {
  if (!stores.has(viewId)) {
    const store = create<ViewState<T>>((set) => ({
      data: null,
      state: "list",
      setState: (nextState, data) => set({ state: nextState, data }),
    }));
    stores.set(viewId, store);
  }

  return useStore(stores.get(viewId)!);
};
