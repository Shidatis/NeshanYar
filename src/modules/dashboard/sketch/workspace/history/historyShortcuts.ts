export type HistoryAction = "undo" | "redo";

export type HistoryShortcutEvent = Pick<
  KeyboardEvent,
  "key" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey"
> &
  Partial<Pick<KeyboardEvent, "code">>;

export function resolveHistoryShortcut(
  event: HistoryShortcutEvent,
): HistoryAction | null {
  const hasModifier = event.ctrlKey || event.metaKey;

  if (!hasModifier || event.altKey) {
    return null;
  }

  const letter = event.key.toLowerCase();
  // Respect Latin layouts such as QWERTZ, and use physical keys for Persian.
  const key = /^[a-z]$/.test(letter)
    ? letter
    : event.code === "KeyZ" || letter === "ظ"
      ? "z"
      : event.code === "KeyY" || letter === "غ"
        ? "y"
        : letter;

  if (key === "z") {
    return event.shiftKey ? "redo" : "undo";
  }

  if (key === "y" && !event.shiftKey) {
    return "redo";
  }

  return null;
}
