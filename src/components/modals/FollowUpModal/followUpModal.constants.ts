import type {
  SalesOpActionType,
  SalesOpStage,
} from "@/modules/dashboard/opportunity/opportunity.types";
import type {
  FollowUpScreen,
  NegotiationDisagreeReason,
  ProformaSendChannel,
  RelatedOutcomeNextAction,
} from "./followUpModal.types";

/**
 * پیش‌فرض موقت وقتی بک‌اند `type` نمی‌فرستد.
 * هر بار روی فلو جدید کار می‌کنیم همین را عوض کنید تا UI روی همان حالت باز شود.
 */
export const FOLLOW_UP_DEV_DEFAULT_ACTION_TYPE: SalesOpActionType =
  "customer_negotiation";

const NEXT_STEP_TITLE = "قدم بعدی چیست؟";
const APPROVED_STEP_TITLE = "پیگیری بعدی چیست؟";
const SEND_PROFORMA_TITLE = "ارسال نسخه نهایی پیش‌فاکتور";

/** Header title of each screen; the detail screen uses the action title instead. */
export const SCREEN_TITLES: Partial<Record<FollowUpScreen, string>> = {
  result: "ثبت پیگیری برای اقدام",
  nextAction: NEXT_STEP_TITLE,
  reschedule: NEXT_STEP_TITLE,
  awaitCustomer: NEXT_STEP_TITLE,
  designFollowUp: NEXT_STEP_TITLE,
  designCustom: NEXT_STEP_TITLE,
  outcomeApproved: APPROVED_STEP_TITLE,
  conversationForm: APPROVED_STEP_TITLE,
  negotiationDisagree: APPROVED_STEP_TITLE,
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
    designFollowUp: { current: 2, nextLabel: NEXT_FOLLOW_UP },
    designCustom: { current: 2, nextLabel: NEXT_FOLLOW_UP },
    outcomeApproved: { current: 2, nextLabel: NEXT_FOLLOW_UP },
    conversationForm: { current: 2, nextLabel: NEXT_FOLLOW_UP },
    negotiationDisagree: { current: 2, nextLabel: NEXT_FOLLOW_UP },
    reschedule: { current: 2, nextLabel: NEXT_ACTION },
    convert: { current: 2, nextLabel: NEXT_ACTION },
    closeOpportunity: { current: 2, nextLabel: NEXT_ACTION },
  };

export const RELATED_OUTCOME_LABELS: Record<RelatedOutcomeNextAction, string> = {
  design_approved: "طرح تایید شد",
  design_revision_requested: "درخواست اصلاح طرح",
  design_rejected: "طرح رد شد",
  proforma_approved: "پیش فاکتور تایید شد",
  proforma_terms_change_requested: "درخواست تغییر قیمت یا شرایط",
  proforma_rejected: "پیش فاکتور رد شد",
  loan_documents_received: "مشتری مدارک رو ارسال کرد",
  loan_awaiting_documents: "در انتظار ارسال مدارک مشتری",
  negotiation_agreed: "توافق حاصل شد",
  negotiation_renegotiate: "نیاز به مذاکره مجدد",
  negotiation_new_proposal: "درخواست پیشنهاد جدید",
  negotiation_disagreed: "عدم توافق با مشتری",
  wait_for_customer: "در انتظار پاسخ",
  custom: "ثبت نتیجه دلخواه",
  close_opportunity: "بستن فرصت",
};

export const NEGOTIATION_DISAGREE_REASON_LABELS: Record<
  NegotiationDisagreeReason,
  string
> = {
  price: "عدم توافق در ارتباط با قیمت",
  payment_terms: "عدم توافق برای شرایط پرداخت",
  design_specs: "عدم توافق در ارتباط با طرح و مشخصات",
  delivery_time: "عدم توافق در ارتباط با زمان تحویل",
  other_supplier: "انتخاب تأمین‌کننده دیگر",
  other: "سایر موارد",
};

export const NEGOTIATION_DISAGREE_REASONS: NegotiationDisagreeReason[] = [
  "price",
  "payment_terms",
  "design_specs",
  "delivery_time",
  "other_supplier",
  "other",
];

/** @deprecated — از RELATED_OUTCOME_LABELS استفاده کنید */
export const DESIGN_NEXT_ACTION_LABELS = RELATED_OUTCOME_LABELS;

export const DESIGN_NEXT_OPTIONS: RelatedOutcomeNextAction[] = [
  "design_approved",
  "design_revision_requested",
  "design_rejected",
  "wait_for_customer",
  "custom",
  "close_opportunity",
];

export const PROFORMA_NEXT_OPTIONS: RelatedOutcomeNextAction[] = [
  "proforma_approved",
  "proforma_terms_change_requested",
  "proforma_rejected",
  "wait_for_customer",
  "custom",
  "close_opportunity",
];

export const LOAN_NEXT_OPTIONS: RelatedOutcomeNextAction[] = [
  "loan_documents_received",
  "loan_awaiting_documents",
  "wait_for_customer",
  "custom",
  "close_opportunity",
];

export const NEGOTIATION_NEXT_OPTIONS: RelatedOutcomeNextAction[] = [
  "negotiation_agreed",
  "negotiation_renegotiate",
  "negotiation_new_proposal",
  "negotiation_disagreed",
  "custom",
  "close_opportunity",
];

/** تایید → صفحه موفقیت با ثبت اقدام جدید (نه مدال تاریخ/مسئول) */
export const RELATED_OUTCOME_APPROVED: RelatedOutcomeNextAction[] = [
  "design_approved",
  "proforma_approved",
  "loan_documents_received",
  "negotiation_agreed",
];

/**
 * گزینه‌هایی که دکمه «ثبت بدون نیاز به تنظیم پیگیری مجدد» دارند.
 * «در انتظار پاسخ» و مسیر «پاسخی دریافت نشد» این دکمه را ندارند.
 */
export const RELATED_OUTCOME_SKIPPABLE: RelatedOutcomeNextAction[] = [
  "design_revision_requested",
  "design_rejected",
  "proforma_terms_change_requested",
  "proforma_rejected",
  "loan_awaiting_documents",
  "negotiation_renegotiate",
  "negotiation_new_proposal",
];

/** نوع‌هایی که فلو تایید/رد/اصلاح مشترک دارند */
export const RELATED_OUTCOME_ACTION_TYPES: SalesOpActionType[] = [
  "designs",
  "proformas",
  "loan",
  "customer_negotiation",
];

export const getRelatedOutcomeOptions = (
  actionType: SalesOpActionType,
): RelatedOutcomeNextAction[] => {
  if (actionType === "proformas") return PROFORMA_NEXT_OPTIONS;
  if (actionType === "loan") return LOAN_NEXT_OPTIONS;
  if (actionType === "customer_negotiation") return NEGOTIATION_NEXT_OPTIONS;
  return DESIGN_NEXT_OPTIONS;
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
