export interface HistoryAvailability {
  past: readonly unknown[];
  future: readonly unknown[];
}

export function getHistoryToolbarState(history: HistoryAvailability) {
  return {
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
