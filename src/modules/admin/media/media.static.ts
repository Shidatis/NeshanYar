import type { MediaType } from "./media.types";

export const MEDIA_TYPE_OPTIONS = [
  { id: "all", label: "همه انواع" },
  { id: "video", label: "ویدیو" },
  { id: "image", label: "تصویر" },
] as const;

/** Shared categories (dashboard help tabs + admin media). */
export const MEDIA_CATEGORY_OPTIONS = [
  { id: "design_page", label: "صفحه طراحی" },
  { id: "customers", label: "مشتریان" },
  { id: "sales_opportunities", label: "فرصت‌های فروش" },
  { id: "projects_orders", label: "پروژه‌ها و سفارش‌ها" },
  { id: "invoices_pricing", label: "فاکتورها و قیمت‌گذاری" },
  { id: "follow_up_today", label: "پیگیری و کارهای امروز" },
  { id: "workspace_settings", label: "میزکار و تنظیمات" },
] as const;

export type MediaCategoryId = (typeof MEDIA_CATEGORY_OPTIONS)[number]["id"];

export const MEDIA_PAGE_OPTIONS = [
  { id: "help", label: "صفحه راهنما" },
  { id: "features", label: "صفحه امکانات" },
] as const;

export type MediaDisplayPageId = (typeof MEDIA_PAGE_OPTIONS)[number]["id"];

export const MEDIA_TYPE_LABEL: Record<MediaType, string> = {
  video: "ویدیو",
  image: "تصویر",
};

export const mediaStaticComboItems = (
  options: readonly { id: string; label: string }[],
) => options.map((item) => ({ id: item.id, label: item.label }));
