export type PlanFeatureValue = true | string;

export type PlanFeature = {
  label: string;
  value: PlanFeatureValue;
};

export type PlanCode = "basic" | "advanced" | "professional";

export type Plan = {
  code: PlanCode;
  title: string;
  description: string;
  /** In toman */
  price: number;
  features: PlanFeature[];
};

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
    price: 1_790_000,
    features: features([
      true,
      "50 درخواست",
      "5 درخواست",
      "300 سند",
      "-",
      "-",
      true,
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
    price: 3_900_000,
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
