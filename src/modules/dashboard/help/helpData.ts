import type { HelpCategoryId } from "./help.types";

export const HELP_TABS: { id: HelpCategoryId; label: string }[] = [
  { id: "all", label: "همه آموزش‌ها" },
  { id: "customers", label: "مشتریان" },
  { id: "sales", label: "فرصت‌های فروش" },
  { id: "projects", label: "پروژه‌ها و سفارش‌ها" },
  { id: "invoices", label: "فاکتورها و قیمت‌گذاری" },
  { id: "followups", label: "پیگیری و کارهای امروز" },
  { id: "workspace", label: "میزکار و تنظیمات" },
];
