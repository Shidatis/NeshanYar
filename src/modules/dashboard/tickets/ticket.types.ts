import type { IBadgeColor } from "st/components/Badge";
import { toJalali } from "st/utils/utils";

export type TicketStatus =
  "new" | "awaiting_reply" | "in_review" | "answered" | "closed";

export type TicketPriority = "urgent" | "high" | "normal" | "low";

export type TicketCategory =
  | "system_performance"
  | "bug_report"
  | "account_access"
  | "subscription_payment"
  | "account";

export type Ticket = {
  id: string;
  code: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  updatedAt: string;
};

export type TicketMessage = {
  id: string;
  authorName: string;
  authorRole?: string;
  side: "customer" | "support";
  text: string;
};

export type TicketsResponse = {
  data: { items: Ticket[]; total: number };
};

export const TICKET_STATUS_META: Record<
  TicketStatus,
  { label: string; color: IBadgeColor }
> = {
  new: { label: "جدید", color: "success" },
  awaiting_reply: { label: "در انتظار پاسخ", color: "warning" },
  in_review: { label: "در حال بررسی", color: "info" },
  answered: { label: "پاسخ داده شده", color: "success" },
  closed: { label: "بسته شده", color: "neutral" },
};

export const TICKET_PRIORITY_META: Record<
  TicketPriority,
  { label: string; className: string; color: IBadgeColor }
> = {
  urgent: { label: "فوری", className: "text-font-error", color: "error" },
  high: { label: "زیاد", className: "text-font-warning", color: "warning" },
  normal: { label: "عادی", className: "text-font-info", color: "info" },
  low: { label: "کم", className: "text-font-success", color: "success" },
};

export const TICKET_CATEGORY_LABEL: Record<TicketCategory, string> = {
  system_performance: "عملکرد سامانه",
  bug_report: "گزارش خطا",
  account_access: "حساب کاربری و دسترسی",
  subscription_payment: "اشتراک و پرداخت",
  account: "حساب کاربری",
};

const MINUTE_MS = 60_000;

export const formatTicketUpdatedAt = (iso: string) => {
  const minutes = Math.floor(
    Math.max(0, Date.now() - new Date(iso).getTime()) / MINUTE_MS,
  );
  if (minutes < 1) return "همین الان";
  if (minutes < 60) return `${String(minutes)} دقیقه پیش`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${String(hours)} ساعت پیش`;
  return toJalali(iso);
};
