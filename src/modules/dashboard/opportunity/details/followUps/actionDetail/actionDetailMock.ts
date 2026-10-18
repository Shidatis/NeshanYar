import type { IBadgeColor } from "st/components/Badge";

/** Sections of the action detail page that have no API yet. */

export type ActionHistoryRow = {
  id: string;
  result: string;
  performedAction: string;
  /** Gregorian `YYYY-MM-DD` */
  date: string;
  description?: string;
};

export type ActionDetailExtras = {
  status: { label: string; color: IBadgeColor };
  history: ActionHistoryRow[];
  payment: {
    advancePercent: number;
    remainPercent: number;
    validityDays: number;
  };
};

export const MOCK_ACTION_DETAIL_EXTRAS: ActionDetailExtras = {
  status: { label: "در انتظار پاسخ", color: "warning" },
  // No follow-up history API yet, so the list starts empty (empty state).
  history: [],
  payment: { advancePercent: 50, remainPercent: 50, validityDays: 7 },
};
