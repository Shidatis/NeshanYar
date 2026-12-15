import { shortcutCode } from "../../shortcutCode";
import { isEditableKeyTarget } from "./quickPan";

function blocksSelectAll(target: unknown): boolean {
  const element = target as { closest?: (selector: string) => unknown } | null;
  return (
    isEditableKeyTarget(target) ||
    !!element?.closest?.(
      'dialog, [role="dialog"], [role="alertdialog"], [role="combobox"], [contenteditable="plaintext-only"]',
    )
  );
}

export function shouldSelectAllCanvasItems(
  event: Pick<
    KeyboardEvent,
    | "key"
    | "code"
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
    shortcutCode(event) === "KeyA" &&
    sketchOwnsKeys &&
    !gestureActive &&
    !event.defaultPrevented &&
    !event.isComposing &&
    !event.repeat &&
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey &&
    !blocksSelectAll(event.target) &&
    !blocksSelectAll(activeElement)
  );
}
