import type { MarqueeSelectionResult } from "./marqueePointer";

import type {
  SelectionMode,
  SelectionOptions,
} from "../../../store/Editor.store";

export interface MarqueeSelectionActions {
  selectItems(
    ids: string[],
    mode?: SelectionMode,
    options?: SelectionOptions,
  ): void;

  clearSelection(): void;
}

export function completeMarqueeSelection(
  result: MarqueeSelectionResult | null,
  startedWithShift: boolean,
  actions: MarqueeSelectionActions,
): void {
  if (result) {
    actions.selectItems(
      result.ids,
      result.mode,
      startedWithShift ? { preserveStyleOwner: true } : { styleOwner: "first" },
    );

    return;
  }

  if (!startedWithShift) {
    actions.clearSelection();
  }
}
