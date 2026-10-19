import type { SmsCampaign } from "./smsCampaign.types";

/** داده موقت تا اتصال API پنل پیامکی */
export const MOCK_SMS_PANEL_STATS = {
  credit: 1_200_000,
  sentThisMonth: 1_284,
  costThisMonth: 386_000,
};

export type SmsTemplate = { id: string; label: string; text: string };

export const MOCK_SMS_TEMPLATES: SmsTemplate[] = [
  {
    id: "satisfaction",
    label: "سنجش رضایت مشتری",
    text: "سلام {نام مشتری} عزیز، از همکاری شما سپاسگزاریم. لطفاً تجربه‌تان از پروژه را با ما در میان بگذارید: {لینک}",
  },
  {
    id: "payment-reminder",
    label: "یادآوری سررسید پرداخت",
    text: "سلام {نام مشتری} عزیز، یادآوری می‌کنیم موعد پرداخت شما نزدیک است. برای هماهنگی با ما در تماس باشید. {نام کسب‌وکار}",
  },
  {
    id: "installation",
    label: "هماهنگی نصب",
    text: "سلام {نام مشتری} عزیز، برای هماهنگی زمان نصب پروژه‌تان لطفاً با ما تماس بگیرید. {نام کسب‌وکار}",
  },
  {
    id: "proforma-follow-up",
    label: "پیگیری پیش‌فاکتور",
    text: "سلام {نام مشتری} عزیز، درباره آخرین پیش‌فاکتور ارسال شده برای شما خواستیم پیگیری کنیم. اگر پرسشی دارید با ما در ارتباط باشید. {نام کسب‌وکار}",
  },
];

export type SmsCustomerGroup = { id: string; label: string; count: number };

export const MANUAL_CUSTOMER_GROUP_ID = "manual";

export const MOCK_SMS_CUSTOMER_GROUPS: SmsCustomerGroup[] = [
  { id: "all", label: "همه مشتریان", count: 1_240 },
  {
    id: "today-follow-up",
    label: "مشتریانی که امروز موعد پیگیری دارند",
    count: 112,
  },
  {
    id: "pending-proforma",
    label: "مشتریان دارای پیش‌فاکتور در انتظار پرداخت",
    count: 27,
  },
  { id: "active-projects", label: "مشتریان دارای پروژه‌های فعال", count: 43 },
  { id: MANUAL_CUSTOMER_GROUP_ID, label: "انتخاب دستی مخاطبان", count: 0 },
];

export const MOCK_SMS_PRICE_PER_RECIPIENT = 10_000;

const templateText = (id: string) =>
  MOCK_SMS_TEMPLATES.find((template) => template.id === id)?.text ?? "";

export const MOCK_SMS_CAMPAIGNS: SmsCampaign[] = [
  {
    id: "campaign-1",
    name: "پیگیری پیش‌فاکتورهای باز",
    audience: "مشتریانی که امروز موعد پیگیری دارند",
    audienceCount: 32,
    createdAt: "2026-10-02T08:51:40Z",
    sentAt: "2026-10-02T12:30:00Z",
    status: "completed",
    cost: 320_000,
    message:
      "سلام {نام مشتری} عزیز، برای پیگیری پیش‌فاکتور شما و پاسخ به پرسش‌ها، در صورت تمایل با ما در تماس باشید. {نام کسب‌وکار}",
  },
  {
    id: "campaign-2",
    name: "هماهنگی نصب پروژه‌ها",
    audience: "مشتریان دارای پروژه‌های فعال",
    audienceCount: 43,
    createdAt: "2026-09-21T06:30:00Z",
    sentAt: "2026-09-21T07:00:00Z",
    status: "completed",
    cost: 430_000,
    message: templateText("installation"),
  },
  {
    id: "campaign-3",
    name: "یادآوری سررسید پرداخت",
    audience: "مشتریان دارای سررسید پرداخت",
    audienceCount: 32,
    createdAt: "2026-09-06T05:45:00Z",
    sentAt: null,
    status: "sending",
    cost: 320_000,
    message: templateText("payment-reminder"),
  },
  {
    id: "campaign-4",
    name: "پیام رضایت پس از نصب",
    audience: "همه مشتریان",
    audienceCount: 320,
    createdAt: "2026-10-13T08:51:40Z",
    sentAt: null,
    status: "canceled",
    cost: 3_200_000,
    message: templateText("satisfaction"),
  },
];
