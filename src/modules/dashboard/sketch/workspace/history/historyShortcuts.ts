import { shortcutCode } from "../shortcutCode";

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

  const key = shortcutCode(event);

  if (key === "KeyZ") {
    return event.shiftKey ? "redo" : "undo";
  }

  if (key === "KeyY" && !event.shiftKey) {
    return "redo";
  }

  return null;
}
