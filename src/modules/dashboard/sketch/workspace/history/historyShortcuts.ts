export type HistoryAction = "undo" | "redo";

export type HistoryShortcutEvent = Pick<
  KeyboardEvent,
  "key" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey"
>;

export function resolveHistoryShortcut(
  event: HistoryShortcutEvent,
): HistoryAction | null {
  const hasModifier = event.ctrlKey || event.metaKey;

  if (!hasModifier || event.altKey) {
    return null;
  }

  const key = event.key.toLowerCase();

  if (key === "z") {
    return event.shiftKey ? "redo" : "undo";
  }

  if (key === "y" && !event.shiftKey) {
    return "redo";
  }

  return null;
}
