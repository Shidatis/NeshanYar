import { create } from "zustand";

type CommandPaletteState = {
  isOpen: boolean;
  /** Becomes true on the first open and stays true; gates the lazy palette chunk. */
  hasOpened: boolean;
  setOpen: (isOpen: boolean) => void;
  toggle: () => void;
};

export const useCommandPaletteStore = create<CommandPaletteState>((set) => ({
  isOpen: false,
  hasOpened: false,
  setOpen: (isOpen) =>
    set((state) => ({ isOpen, hasOpened: state.hasOpened || isOpen })),
  toggle: () => set((state) => ({ isOpen: !state.isOpen, hasOpened: true })),
}));
