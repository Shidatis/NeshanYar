export type PlanFeatureValue = true | string;

export type PlanFeature = {
  label: string;
  value: PlanFeatureValue;
  comingSoon?: boolean;
};

export type PlanCode = "basic" | "advanced" | "professional";

export type PlanBillingPeriod = number;

export type Plan = {
  code: PlanCode;
  title: string;
  description: string;
  features: PlanFeature[];
};

export type PlanPeriodPricing = {
  price: number;
  originalPrice?: number;
  discountPercent?: number;
};

export function getDurationTabLabel(months: number) {
  return months === 12 ? "1 سال" : `${months} ماه`;
}

export function getDurationPeriodLabel(months: number) {
  if (months === 1) return "ماهانه";
  if (months === 12) return "سالانه";
  return `${months} ماهه`;
}

/** Monthly API price × duration discount × month count. */
export function getPlanPeriodPricing(
  monthlyPrice: number,
  duration: { months: number; discountPercent: number },
): PlanPeriodPricing {
  if (duration.months === 1 || duration.discountPercent <= 0) {
    return { price: monthlyPrice * duration.months };
  }

  const originalPrice = monthlyPrice * duration.months;
  const price = Math.round(
    monthlyPrice * (1 - duration.discountPercent / 100) * duration.months,
  );

  return {
    price,
    originalPrice,
    discountPercent: duration.discountPercent,
  };
}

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

const COMING_SOON_FEATURE_LABELS = new Set<string>([
  "تولید و نصب",
  "هوش تجاری (BI)",
  "عامل هوش مصنوعی (AI-Agent)",
  "مدل هوش مصنوعی (AI-Model)",
]);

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
    comingSoon: COMING_SOON_FEATURE_LABELS.has(label),
  }));
}

/** DOM order: عادی (start/right in RTL), پیشرفته, حرفه‌ای (end/left). */
export const PLANS: Plan[] = [
  {
    code: "basic",
    title: "عادی",
    description: "برای شروع و مدیریت روزمره",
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
