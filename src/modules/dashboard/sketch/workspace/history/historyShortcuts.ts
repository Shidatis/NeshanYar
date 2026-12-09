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

  // `code` is the physical key, so non-Latin layouts (e.g. Persian) still match.
  const key = event.key.toLowerCase();
  const isZ = event.code === "KeyZ" || key === "z";
  const isY = event.code === "KeyY" || key === "y";

  if (isZ) {
    return event.shiftKey ? "redo" : "undo";
  }

  if (isY && !event.shiftKey) {
    return "redo";
  }

  return null;
}
