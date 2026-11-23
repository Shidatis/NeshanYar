export const ADMIN_FAQ_CATEGORIES = [
  {
    id: "customers",
    label: "مشتریان",
  },
  {
    id: "sales_opportunities",
    label: "فرصت‌های فروش",
  },
  {
    id: "projects",
    label: "پروژه‌ها",
  },
  {
    id: "workspace_access",
    label: "میزکار و دسترسی‌ها",
  },
  {
    id: "subscription_payment",
    label: "اشتراک و پرداخت",
  },
  {
    id: "account",
    label: "حساب کاربری",
  },
  {
    id: "pricing_quotes",
    label: "قیمت‌گذاری و پیش‌فاکتور",
  },
  {
    id: "support",
    label: "پشتیبانی",
  },
];

export const ADMIN_DISPLAY_LOCATIONS = [
  {
    id: "faq",
    label: "سوالات متداول",
  },
  {
    id: "help_center",
    label: "مرکز راهنما",
  },
  {
    id: "about_us",
    label: "درباره ما",
  },
];

export type AdminFaq = {
  id: string;
  question: string;
  answer: string;
  category?: string | null;
  displayLocations?: (string | { id: string })[] | null;
  publishedAt?: string | null;
};

export const getFaqCategoryLabel = (category: AdminFaq["category"]) =>
  ADMIN_FAQ_CATEGORIES.find(({ id }) => id === category)?.label ??
  category ??
  "—";

export const getFaqLocationIds = (locations: AdminFaq["displayLocations"]) =>
  (locations ?? []).map((location) =>
    typeof location === "string" ? location : location.id,
  );

export const formatFaqLocations = (locations: AdminFaq["displayLocations"]) =>
  getFaqLocationIds(locations)
    .map(
      (id) =>
        ADMIN_DISPLAY_LOCATIONS.find((item) => item.id === id)?.label ?? id,
    )
    .join("، ") || "—";
