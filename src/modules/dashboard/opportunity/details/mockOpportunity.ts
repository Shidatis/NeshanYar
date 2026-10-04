import type {
  OpportunityDetailData,
  OpportunityStageId,
} from "./types";

export const OPPORTUNITY_STAGES: {
  id: OpportunityStageId;
  label: string;
  description: string;
}[] = [
  {
    id: "awareness",
    label: "آگاهی",
    description: "مشتری با برند ما آشنا شد.",
  },
  {
    id: "evaluation",
    label: "ارزیابی و جذب",
    description: "نیاز مشتری بررسی و جذب می‌شود.",
  },
  {
    id: "decision",
    label: "تصمیم و خرید",
    description: "مشتری در حال تصمیم‌گیری برای خرید است.",
  },
  {
    id: "bonding",
    label: "پیوند و رضایت",
    description: "ارتباط و رضایت پس از خرید شکل می‌گیرد.",
  },
  {
    id: "feedback",
    label: "بازخورد و وفاداری",
    description: "بازخورد گرفته می‌شود و وفاداری تقویت می‌شود.",
  },
  {
    id: "advocacy",
    label: "طرفداری",
    description: "مشتری به سفیر برند تبدیل می‌شود.",
  },
];

const MOCK_OPPORTUNITIES: Record<string, OpportunityDetailData> = {
  "opp-1": {
    id: "opp-1",
    title: "تابلوفلکسی مجتمع الماس",
    customer: "مجتمع تجاری الماس",
    customerType: "حقیقی",
    phone: "09112345678",
    registeredAt: "1405/06/29",
    projectValue: 32_000_000,
    accountManager: "علی رضایی",
    lastInteraction: "1405/06/20 - نصب تابلو (تابلوسردر فروشگاه زیبا)",
    description: "",
    stageId: "awareness",
  },
};

export function getOpportunityDetail(
  id: string,
): OpportunityDetailData | undefined {
  return MOCK_OPPORTUNITIES[id] ?? MOCK_OPPORTUNITIES["opp-1"];
}
