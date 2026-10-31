export const isModified = (event: { ctrlKey: boolean; metaKey: boolean }) =>
  event.ctrlKey || event.metaKey;

/** Ctrl/⌘ + K by physical key, so it works on Persian keyboard layouts too. */
export const isPaletteHotkey = (event: KeyboardEvent) =>
  !event.isComposing &&
  event.code === "KeyK" &&
  isModified(event) &&
  !event.altKey &&
  !event.shiftKey;

/** Warms the lazy palette chunk (hover / focus on the trigger). Safe to call repeatedly. */
export const preloadCommandPalette = () => {
  void import("./CommandPalette");
};
