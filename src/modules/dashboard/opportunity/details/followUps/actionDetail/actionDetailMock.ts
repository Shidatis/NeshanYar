import type { IBadgeColor } from "st/components/Badge";

/** Sections of the action detail page that have no API yet. */


export type ActionDetailExtras = {
  status: { label: string; color: IBadgeColor };

  payment: {
    advancePercent: number;
    remainPercent: number;
    validityDays: number;
  };
};

// export const MOCK_ACTION_DETAIL_EXTRAS: ActionDetailExtras = {
//   status: { label: "در انتظار پاسخ", color: "warning" },

//   payment: { advancePercent: 50, remainPercent: 50, validityDays: 7 },
// };
