import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import type { FollowUpScreen, ProformaSendChannel } from "./followUpModal.types";

const NEXT_STEP_TITLE = "قدم بعدی چیست؟";
const SEND_PROFORMA_TITLE = "ارسال نسخه نهایی پیش‌فاکتور";

/** Header title of each screen; the detail screen uses the action title instead. */
export const SCREEN_TITLES: Partial<Record<FollowUpScreen, string>> = {
  result: "پیگیری انجام شد",
  nextAction: NEXT_STEP_TITLE,
  reschedule: NEXT_STEP_TITLE,
  awaitCustomer: NEXT_STEP_TITLE,
  convert: NEXT_STEP_TITLE,
  closeOpportunity: NEXT_STEP_TITLE,
  proformaList: SEND_PROFORMA_TITLE,
  sendProforma: SEND_PROFORMA_TITLE,
  proformaDetail: "جزئیات پیش‌فاکتور",
  changePhone: "تغییر شماره تماس",
};

export type FollowUpStepsState = { current: 1 | 2; nextLabel: string };

const NEXT_FOLLOW_UP = "پیگیری بعدی";
const NEXT_ACTION = "اقدام بعدی";

/** Screens that show the two-step header. */
export const SCREEN_STEPS: Partial<Record<FollowUpScreen, FollowUpStepsState>> =
  {
    result: { current: 1, nextLabel: NEXT_FOLLOW_UP },
    nextAction: { current: 2, nextLabel: NEXT_FOLLOW_UP },
    awaitCustomer: { current: 2, nextLabel: NEXT_FOLLOW_UP },
    reschedule: { current: 2, nextLabel: NEXT_ACTION },
    convert: { current: 2, nextLabel: NEXT_ACTION },
    closeOpportunity: { current: 2, nextLabel: NEXT_ACTION },
  };

export const STAGE_LABELS: Record<SalesOpStage, string> = {
  awareness: "مرحله ۱: آگاهی",
  evaluation: "مرحله ۲: ارزیابی و اجرا",
  decision: "مرحله ۳: تصمیم و خرید",
};

export const toFollowUpStage = (
  stage?: string | null,
): SalesOpStage | undefined =>
  stage && stage in STAGE_LABELS ? (stage as SalesOpStage) : undefined;

export const PROJECT_STAGE_LABEL = "مرحله ۴: پیوند و رضایت";

/** Congrats texts after converting to a project, by the stage it came from. */
export const CONGRATS: Record<
  SalesOpStage,
  {
    title: (opportunityTitle: string) => string;
    lines: string[];
    highlight?: string;
  }
> = {
  awareness: {
    title: () => "عالی پیش رفتی!",
    lines: [
      "این فرصت فروش مستقیماً از مرحله آگاهی مشتری به پیوند و رضایت رسید.",
      "یعنی تونستی در زمان کوتاه، توجه مشتری رو به یک ارتباط ارزشمند تبدیل کنی.",
    ],
    highlight: "این دقیقاً یک حرکت موفق در مسیر فروشه.",
  },
  evaluation: {
    title: () => "عملکرد عالی!",
    lines: [
      "این فرصت فروش از مرحله ارزیابی و اجرا مستقیماً به پیوند و رضایت رسید.",
      "یعنی مشتری بدون توقف‌های اضافی، ارزش پیشنهادی تو رو پذیرفته و وارد مرحله رضایت شده.",
    ],
    highlight: "یک قدم سریع و مؤثر برای تبدیل فرصت به مشتری وفادار.",
  },
  decision: {
    title: (opportunityTitle) =>
      `تبریک، شما موفق شده‌اید فرصت فروش ${opportunityTitle} را به یک پروژه تبدیل کنید.`,
    lines: [
      "شما مرحله ۳ یعنی تصمیم و خرید را با موفقیت طی کرده‌اید.",
      "از حالا به بعد وارد مرحله ۴ یعنی پیوند و رضایت می‌شوید.",
    ],
  },
};

export const SEND_CHANNEL_LABELS: Record<ProformaSendChannel, string> = {
  social: "اشتراک‌گذاری",
  sms: "پیامک",
};
