export const SortItemBaseDate = {
  asc: "جدیدترین",
  desc: "قدیمیترین",
};

export const SortItemBaseValue = {
  asc: "زیاد به کم",
  desc: "کم به زیاد",
};

/** نام ماه‌های شمسی — ۰-پایه: index ۰ = فروردین. */
export const persianMonths = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

export const GenderItems = [
  {
    id: 0,
    label: "مرد",
  },
  {
    id: 1,
    label: "زن",
  },
];

export const isActiveCombo = [
  {
    id: 1,
    label: "فعال",
  },
  {
    id: 0,
    label: "غیرفعال",
  },
];

export const REVALIDATE_TIME = 60 * 1; /* 1 minutes in seconds */

export const statusOptions = [
  {
    id: "all",
    label: "همه",
  },
  {
    id: "active",
    label: "فعال",
  },
  {
    id: "inactive",
    label: "غیرفعال",
  },
  {
    id: "new",
    label: "جدید",
  },
];
export const accountTypeOptions = [
  {
    id: "customer",
    label: "مشتری عادی",
  },
  {
    id: "skilled",
    label: "استاد کار",
  },
  {
    id: "artisan",
    label: "مغازه‌دار",
  },
];
export const viewOptions = [
  {
    id: "all",
    label: "همه",
  },
  {
    id: "active",
    label: "فعال",
  },
  {
    id: "inactive",
    label: "غیرفعال",
  },
  {
    id: "special",
    label: "ویژه",
  },
  {
    id: "high_precision",
    label: "دقیق",
  },
];

export const sortItems = [
  {
    id: "newest",
    label: "جدید به قدیم",
  },
  {
    id: "oldest",
    label: "قدیمی به جدید",
  },
];

export const BLOG_PAGE_SIZE = 9;

export const ProjectUsageOptions = [
  {
    id: "building_construction",
    label: "ساختمان‌سازی",
  },
  {
    id: "shed_construction",
    label: "سوله‌سازی",
  },
  {
    id: "civil_and_road",
    label: "عمرانی و راه‌سازی",
  },
  {
    id: "heavy_industry",
    label: "صنایع سنگین",
  },
];

export const ProductSortOptions = [
  {
    id: "bestsellers",
    label: "پرفروش‌ترین‌ها",
    type: "filter",
  },
  {
    id: "newest",
    label: "جدیدترین",
    type: "sort",
  },
  {
    id: "most_popular",
    label: "محبوب‌ترین",
    type: "filter",
  },
  {
    id: "ready_to_ship",
    label: "آماده ارسال",
    type: "filter",
  },
] as const;

export const ProductFiltereOptions = [
  {
    id: "bestsellers",
    label: "پرفروش",
    type: "filter",
  },
  {
    id: "ready_to_ship",
    label: "آماده ارسال",
    type: "filter",
  },
  {
    id: "newest",
    label: "جدیدترین",
    type: "sort",
  },
  {
    id: "most_popular",
    label: "محبوب‌ترین",
    type: "filter",
  },
] as const;

export const FaqCategoryItems = [
  {
    id: "contact_us",
    label: "تماس با ما",
  },
  {
    id: "about_us",
    label: "درباره ما",
  },
  {
    id: "faq",
    label: "سواالات متداول",
  },
];
export const recieptStatusOptions = [
  {
    id: "pending",
    label: "فعال",
  },
  {
    id: "approved",
    label: "تایید شده",
  },
  {
    id: "rejected",
    label: "رد شده",
  },
];
