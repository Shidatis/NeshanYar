import { create } from "zustand";

type SharedData = Record<string, unknown>;

interface ShareDataStore {
  data: SharedData;
  setData: <T>(key: string, value: T) => void;
  getData: <T>(key: string) => T | undefined;
  removeData: (key: string) => void;
  clearData: () => void;
}

export const useShareData = create<ShareDataStore>((set, get) => ({
  data: {},

  setData: (key, value) =>
    set((state) => ({
      data: {
        ...state.data,
        [key]: value,
      },
    })),

  getData: <T>(key: string): T | undefined => {
    return get().data[key] as T | undefined;
  },

  removeData: (key) =>
    set((state) => {
      const next = { ...state.data };
      delete next[key];

      return { data: next };
    }),

  clearData: () => set({ data: {} }),
}));
