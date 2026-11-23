import { isEditableKeyTarget } from "./quickPan";

function blocksDelete(target: unknown): boolean {
  const element = target as { closest?: (selector: string) => unknown } | null;
  return (
    isEditableKeyTarget(target) ||
    !!element?.closest?.(
      'dialog, [role="dialog"], [role="alertdialog"], [role="combobox"], [contenteditable="plaintext-only"]',
    )
  );
}

export function shouldDeleteCanvasSelection(
  event: Pick<
    KeyboardEvent,
    | "key"
    | "target"
    | "defaultPrevented"
    | "isComposing"
    | "repeat"
    | "ctrlKey"
    | "altKey"
    | "metaKey"
    | "shiftKey"
  >,
  activeElement: unknown,
  sketchOwnsKeys: boolean,
  gestureActive: boolean,
): boolean {
  return (
    event.key === "Delete" &&
    sketchOwnsKeys &&
    !gestureActive &&
    !event.defaultPrevented &&
    !event.isComposing &&
    !event.repeat &&
    !event.ctrlKey &&
    !event.altKey &&
    !event.metaKey &&
    !event.shiftKey &&
    !blocksDelete(event.target) &&
    !blocksDelete(activeElement)
  );
}
