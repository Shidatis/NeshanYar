import { shortcutCode } from "../../shortcutCode";
import { isEditableKeyTarget } from "./quickPan";

export type ClipboardShortcut = "copy" | "paste" | "duplicate";

function blocksClipboardShortcut(target: unknown): boolean {
  const element = target as {
    closest?: (selector: string) => unknown;
  } | null;

  return (
    isEditableKeyTarget(target) ||
    !!element?.closest?.(
      'dialog, [role="dialog"], [role="alertdialog"], [role="combobox"], [contenteditable="plaintext-only"]',
    )
  );
}

export function resolveClipboardShortcut(
  event: Pick<
    KeyboardEvent,
    | "key"
    | "target"
    | "defaultPrevented"
    | "isComposing"
    | "repeat"
    | "ctrlKey"
    | "metaKey"
    | "altKey"
    | "shiftKey"
  > & Partial<Pick<KeyboardEvent, "code">>,
  activeElement: unknown,
  sketchOwnsKeys: boolean,
  gestureActive: boolean,
): ClipboardShortcut | null {
  if (
    !sketchOwnsKeys ||
    gestureActive ||
    event.defaultPrevented ||
    event.isComposing ||
    event.repeat ||
    (!event.ctrlKey && !event.metaKey) ||
    event.altKey ||
    event.shiftKey ||
    blocksClipboardShortcut(event.target) ||
    blocksClipboardShortcut(activeElement)
  ) {
    return null;
  }

  switch (shortcutCode(event)) {
    case "KeyC":
      return "copy";

    case "KeyV":
      return "paste";

    case "KeyD":
      return "duplicate";

    default:
      return null;
  }
}
