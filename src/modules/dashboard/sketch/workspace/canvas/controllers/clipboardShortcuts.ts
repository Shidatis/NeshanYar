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
  >,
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

  switch (event.key.toLowerCase()) {
    case "c":
      return "copy";

    case "v":
      return "paste";

    case "d":
      return "duplicate";

    default:
      return null;
  }
}
