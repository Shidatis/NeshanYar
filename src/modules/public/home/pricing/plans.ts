export type PlanFeatureValue = true | string;

export type PlanFeature = {
  label: string;
  value: PlanFeatureValue;
};

export type PlanCode = "basic" | "advanced" | "professional";

export type PlanBillingPeriod = 1 | 3 | 6 | 12;

export type Plan = {
  code: PlanCode;
  title: string;
  description: string;
  /** Final price in toman */
  price: number;
  /** Strikethrough list price when discounted */
  originalPrice?: number;
  /** e.g. 10 → «10% تخفیف» */
  discountPercent?: number;
  features: PlanFeature[];
};

export const PLAN_BILLING_PERIODS: {
  months: PlanBillingPeriod;
  label: string;
  periodLabel: string;
}[] = [
  { months: 1, label: "1 ماه", periodLabel: "ماهانه" },
  { months: 3, label: "3 ماه", periodLabel: "3 ماهه" },
  { months: 6, label: "6 ماه", periodLabel: "6 ماهه" },
  { months: 12, label: "1 سال", periodLabel: "سالانه" },
];

const FEATURE_LABELS = [
  "مدیریت ارتباط با مشتری (CRM)",
  "محاسبه قیمت",
  "درخواست وام",
  "حسابداری",
  "صفحه طراحی",
  "تولید و نصب",
  "پنل پیامکی",
  "چت با مشتری",
  "هوش تجاری (BI)",
  "عامل هوش مصنوعی (AI-Agent)",
  "مدل هوش مصنوعی (AI-Model)",
] as const;

function features(
  values: readonly [
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
    PlanFeatureValue,
  ],
): PlanFeature[] {
  return FEATURE_LABELS.map((label, index) => ({
    label,
    value: values[index],
  }));
}

/** DOM order: عادی (start/right in RTL), پیشرفته, حرفه‌ای (end/left). */
export const PLANS: Plan[] = [
  {
    code: "basic",
    title: "عادی",
    description: "برای شروع و مدیریت روزمره",
    price: 1_900_000,
    originalPrice: 2_400_000,
    discountPercent: 20,
    features: features([
      true,
      "50 درخواست",
      "5 درخواست",
      "300 سند",
      "-",
      "-",
      "-",
      "-",
      "-",
      "-",
      "-",
    ]),
  },
  {
    code: "advanced",
    title: "پیشرفته",
    description: "برای مدیریت یکپارچه و توسعه کسب‌وکار",
    price: 4_900_000,
    originalPrice: 6_100_000,
    discountPercent: 20,
    features: features([
      true,
      "100 درخواست",
      "10 درخواست",
      "1000 سند",
      true,
      true,
      true,
      "50 نفر",
      "محدود",
      "-",
      "محدود",
    ]),
  },
  {
    code: "professional",
    title: "حرفه‌ای",
    description: "برای کسب‌وکارهای بزرگ و نیازهای گسترده",
    price: 9_900_000,
    originalPrice: 12_400_000,
    discountPercent: 20,
    features: features([
      true,
      "500 درخواست",
      "نامحدود",
      "نامحدود",
      true,
      true,
      true,
      "نامحدود",
      "جامع",
      true,
      "ظرفیت بالا",
    ]),
  },
];
