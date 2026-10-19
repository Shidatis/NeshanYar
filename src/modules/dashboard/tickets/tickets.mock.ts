import type { Ticket, TicketMessage } from "./ticket.types";

/** داده موقت تا اتصال API تیکت‌ها */
export const MOCK_TICKET_STATS = {
  total: 6,
  awaitingReply: 2,
  inReview: 1,
  closed: 3,
};

export const MOCK_TICKETS: Ticket[] = [
  {
    id: "PR-0284",
    code: "PR-0284",
    subject: "خطا هنگام ثبت پروژه جدید",
    category: "system_performance",
    priority: "urgent",
    status: "new",
    updatedAt: "2026-10-19T05:30:00Z",
  },
  {
    id: "PR-0281",
    code: "PR-0281",
    subject: "مغایرت در مبلغ تمدید اشتراک",
    category: "bug_report",
    priority: "high",
    status: "awaiting_reply",
    updatedAt: "2026-10-18T11:00:00Z",
  },
  {
    id: "PR-0275",
    code: "PR-0275",
    subject: "عدم دریافت کد ورود",
    category: "account_access",
    priority: "normal",
    status: "answered",
    updatedAt: "2026-09-05T08:00:00Z",
  },
  {
    id: "PR-0257",
    code: "PR-0257",
    subject: "پرداخت انجام شده اما اشتراک فعال نیست",
    category: "subscription_payment",
    priority: "low",
    status: "closed",
    updatedAt: "2026-10-06T08:00:00Z",
  },
  {
    id: "PR-0252",
    code: "PR-0252",
    subject: "خطا در بارگذاری پیوست",
    category: "account",
    priority: "normal",
    status: "in_review",
    updatedAt: "2026-10-10T08:00:00Z",
  },
];

const MOCK_TICKET_THREADS: Record<string, TicketMessage[]> = {
  "PR-0284": [
    {
      id: "PR-0284-1",
      authorName: "علی",
      authorRole: "مدیر کارگاه",
      side: "customer",
      text: "سلام، زمانی که میخوام پروژه جدید وارد کنم خطای ناشناخته دریافت میکنم لطفا رسیدگی شود.",
    },
    {
      id: "PR-0284-2",
      authorName: "علی رضایی",
      authorRole: "تابلویار",
      side: "support",
      text: "سلام، متوجه شدم که هنگام وارد کردن پروژه جدید با خطای ناشناخته‌ای مواجه می‌شوید. لطفاً اطلاعات بیشتری در مورد این مشکل ارائه دهید تا بتوانیم به شما کمک کنیم.",
    },
    {
      id: "PR-0284-3",
      authorName: "علی",
      authorRole: "مدیر کارگاه",
      side: "customer",
      text: "سلام، به نظر می‌رسد که این خطا در نسخه جدید نرم‌افزار بوجود آمده است.",
    },
  ],
};

const genericThread = (ticketId: string): TicketMessage[] => [
  {
    id: `${ticketId}-1`,
    authorName: "علی",
    authorRole: "مدیر کارگاه",
    side: "customer",
    text: "سلام، لطفاً این مورد را بررسی کنید.",
  },
  {
    id: `${ticketId}-2`,
    authorName: "علی رضایی",
    authorRole: "تابلویار",
    side: "support",
    text: "سلام، درخواست شما دریافت شد و در حال بررسی است. نتیجه را از همین بخش به شما اطلاع می‌دهیم.",
  },
];

export const getMockTicketThread = (ticketId: string) =>
  MOCK_TICKET_THREADS[ticketId] ?? genericThread(ticketId);
