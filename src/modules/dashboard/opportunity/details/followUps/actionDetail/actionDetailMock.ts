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
  history: [
    {
      id: "1",
      result: "مشتری پاسخ داد",
      performedAction: "تبدیل به پروژه",
      date: "2026-09-23",
      description:
        "پس از پیگیری مداوم مشتری، ما توانستیم پیش‌فاکتور را نهایی کرده و پروژه را آغاز کنیم.",
    },
    {
      id: "2",
      result: "هنوز پاسخی دریافت نشد",
      performedAction: "تنظیم پیگیری دوباره - تاریخ: ۱۴۰۵/۰۷/۳۰",
      date: "2026-09-19",
    },
    {
      id: "3",
      result: "مشتری پاسخ داد",
      performedAction: "منتظر پاسخ مشتری - پیگیری بعدی: ۱۴۰۵/۰۷/۰۱",
      date: "2026-09-11",
    },
    {
      id: "4",
      result: "مشتری پاسخ داد",
      performedAction: "ارسال نسخه نهایی پیش‌فاکتور",
      date: "2026-08-21",
    },
  ],
  payment: { advancePercent: 50, remainPercent: 50, validityDays: 7 },
};
