import { isEditableKeyTarget } from "./quickPan";

function blocksDelete(target: unknown, layerList?: HTMLElement): boolean {
  const element = target as { closest?: (selector: string) => unknown } | null;
  const dialog = element?.closest?.('dialog, [role="dialog"]');
  return (
    isEditableKeyTarget(target) ||
    (!!dialog && dialog !== layerList?.closest('dialog, [role="dialog"]')) ||
    !!element?.closest?.(
      '[role="alertdialog"], [role="combobox"], [contenteditable="plaintext-only"]',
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
  layerList?: HTMLElement,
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
    !blocksDelete(event.target, layerList) &&
    !blocksDelete(activeElement, layerList)
  );
}
