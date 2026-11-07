export type SelectionTransformMode = "resize" | "rotate";

export interface TransformModeClick {
  currentMode: SelectionTransformMode;
  selectedIdsBeforePointerDown: readonly string[];
  clickedId: string | null;
  shiftKey: boolean;
  didDrag: boolean;
}

export function getNextSelectionTransformMode({
  currentMode,
  selectedIdsBeforePointerDown,
  clickedId,
  shiftKey,
  didDrag,
}: TransformModeClick): SelectionTransformMode {
  if (!clickedId || shiftKey) {
    return "resize";
  }

  const alreadySelected = selectedIdsBeforePointerDown.includes(clickedId);

  // Moving objects must not toggle the mode.
  if (didDrag) {
    return alreadySelected ? currentMode : "resize";
  }

  // A second click on a single selected item
  // switches between resize and rotate.
  if (alreadySelected) {
    return currentMode === "resize" ? "rotate" : "resize";
  }

  // New selection or collapsing a multi-selection.
  return "resize";
}
