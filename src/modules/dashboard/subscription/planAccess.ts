import {
  PLANS,
  type PlanCode,
  type PlanFeatureValue,
} from "@/modules/public/home/pricing/plans";
import type { CurrentSubscription } from "./subscription.types";

export const PLAN_FEATURE_LABELS = {
  crm: "مدیریت ارتباط با مشتری (CRM)",
  pricing: "محاسبه قیمت",
  loans: "درخواست وام",
  accounting: "حسابداری",
  design: "صفحه طراحی",
  production: "تولید و نصب",
  sms: "پنل پیامکی",
  chat: "چت با مشتری",
  bi: "هوش تجاری (BI)",
  aiAgent: "عامل هوش مصنوعی (AI-Agent)",
  aiModel: "مدل هوش مصنوعی (AI-Model)",
} as const;

export type PlanFeatureKey = keyof typeof PLAN_FEATURE_LABELS;

const PAID_PLAN_CODES: readonly PlanCode[] = [
  "basic",
  "advanced",
  "professional",
];

export const isPaidPlanCode = (planCode: string): planCode is PlanCode =>
  (PAID_PLAN_CODES as readonly string[]).includes(planCode);

export const isSubscriptionExpired = (
  endsAt: string | null | undefined,
  now = Date.now(),
) => {
  if (!endsAt) return false;
  const endMs = new Date(endsAt).getTime();
  return Number.isFinite(endMs) && endMs < now;
};

const featureAllowsOperate = (value: PlanFeatureValue | undefined) =>
  value != null && value !== "-";

export type PlanLockReason = "notReady" | "account" | "feature" | null;

export const PLAN_LOCK_ACCOUNT_MESSAGE =
  "اشتراک فعلی شما اجازه ایجاد و ویرایش را نمی‌دهد.";
export const PLAN_LOCK_FEATURE_MESSAGE =
  "این امکان در اشتراک فعلی شما فعال نیست.";

export const getPlanLockReason = ({
  subscription,
  isReady,
  feature,
  now = Date.now(),
}: {
  subscription?: CurrentSubscription | null;
  isReady: boolean;
  feature: PlanFeatureKey;
  now?: number;
}): PlanLockReason => {
  if (!isReady) return "notReady";
  if (!subscription) return "account";
  if (isSubscriptionExpired(subscription.endsAt, now)) return "account";
  if (!isPaidPlanCode(subscription.planCode)) return "account";

  const plan = PLANS.find((item) => item.code === subscription.planCode);
  if (!plan) return "account";

  const label = PLAN_FEATURE_LABELS[feature];
  const row = plan.features.find((item) => item.label === label);
  return featureAllowsOperate(row?.value) ? null : "feature";
};

export const canOperatePlanFeature = ({
  subscription,
  isReady,
  feature,
  now = Date.now(),
}: {
  subscription?: CurrentSubscription | null;
  isReady: boolean;
  feature: PlanFeatureKey;
  now?: number;
}): boolean =>
  getPlanLockReason({ subscription, isReady, feature, now }) == null;

/** Paid professional only; trial and other plans cannot open report assistant. */
export const canAccessReportAssistant = (
  subscription?: CurrentSubscription | null,
  now = Date.now(),
) => {
  if (!subscription) return false;
  if (subscription.planCode !== "professional") return false;
  if (subscription.source === "trial") return false;
  if (isSubscriptionExpired(subscription.endsAt, now)) return false;
  return true;
};

export const planLockToastMessage = (reason: PlanLockReason) => {
  if (reason === "feature") return PLAN_LOCK_FEATURE_MESSAGE;
  if (reason === "account") return PLAN_LOCK_ACCOUNT_MESSAGE;
  return null;
};
