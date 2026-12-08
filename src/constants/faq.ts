export const FAQ_CATEGORIES = [
  {
    id: "getting_started",
    label: "آشنایی با تابلویار",
    desc: "تابلویار چیست و برای چه کسب‌وکارهایی مناسب است؟",
  },
  {
    id: "customers_sales_opportunities",
    label: "مشتریان و فرصت‌های فروش",
    desc: "ثبت مشتری، پیگیری ارتباطات و مدیریت فرصت‌ها",
  },
  {
    id: "projects_orders",
    label: "پروژه‌ها و سفارش‌ها",
    desc: "مدیریت پروژه، فایل‌ها و وضعیت سفارش‌ها",
  },
  {
    id: "subscription_payment",
    label: "اشتراک و پرداخت",
    desc: "خرید، تمدید، تغییر پلن و پیگیری پرداخت",
  },
  {
    id: "account_technical_issues",
    label: "حساب کاربری و مشکلات فنی",
    desc: "ورود، تنظیمات حساب و گزارش خطا",
  },
] as const;

export type FaqCategoryId = (typeof FAQ_CATEGORIES)[number]["id"];

export const FAQ_DISPLAY_LOCATIONS = [
  { id: "home", label: "صفحه اصلی" },
  { id: "faq", label: "سوالات متداول" },
  { id: "help_center", label: "مرکز راهنما" },
  { id: "contact_us", label: "ارتباط با ما" },
  { id: "subscription", label: "تعرفه‌ها و اشتراک" },
] as const;

export type FaqDisplayLocation = (typeof FAQ_DISPLAY_LOCATIONS)[number]["id"];
