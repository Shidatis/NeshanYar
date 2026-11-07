import type { MarqueeSelectionResult } from "./marqueePointer";

export interface MarqueeSelectionActions {
  selectItems(ids: string[], mode?: "replace" | "add" | "toggle"): void;
  clearSelection(): void;
}

/**
 * Apply the result of a completed marquee.
 * A click on empty space produces a null result.
 *
 * Cancellation must not call this function.
 */
export function completeMarqueeSelection(
  result: MarqueeSelectionResult | null,
  startedWithShift: boolean,
  actions: MarqueeSelectionActions,
): void {
  if (result) {
    actions.selectItems(result.ids, result.mode);
    return;
  }

  // Normal empty click clears selection.
  // Shift + empty click preserves selection.
  if (!startedWithShift) {
    actions.clearSelection();
  }
}
