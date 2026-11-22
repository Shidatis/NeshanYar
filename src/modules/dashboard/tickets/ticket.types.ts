import type { IBadgeColor } from "st/components/Badge";
import { toJalali } from "st/utils/utils";

export type TicketStatus =
  "new" | "awaiting_reply" | "in_review" | "answered" | "closed";

export type TicketPriority = "urgent" | "high" | "normal" | "low";

export type TicketCategory =
  | "system"
  | "bug"
  | "account"
  | "subscription"
  | "customer"
  | "sales_opportunity"
  | "proforma"
  | "action"
  | "pricing"
  | "supply"
  | "sms"
  | "workspace";

export type Ticket = {
  id: string;
  code: string;
  number: number;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  lastActivityAt: string;
  workspaceId: string;
  workspaceName: string;
  createdByName: string;
};

export type TicketMessage = {
  id: string;
  body: string;
  createdAt: string;
  author: TicketMessageAuthor;
  attachments: TicketAttachment[];
};

export type TicketMessageAuthor = {
  id: string | null;
  fullName: string;
  side: "user" | "support";
  roleLabel: string;
};

export type TicketAttachment = {
  id: string;
  key: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
};

export type TicketDetail = Ticket & {
  updatedAt: string;
  closedAt: string | null;
  createdById: string;
  messages: TicketMessage[];
};

export type TicketsListResponse = {
  total: number;
  page: number;
  limit: number;
  items: Ticket[];
  summary: {
    total: number;
    needsReply: number;
    inReview: number;
    closed: number;
  };
};

export type TicketsResponse = {
  data: TicketsListResponse;
};

export type TicketOption = {
  value: string;
  label: string;
};

export type TicketOptionsResponse = {
  categories: TicketOption[];
  priorities: TicketOption[];
  statuses: TicketOption[];
  sorts: TicketOption[];
};

export type CreateTicketPayload = {
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  body: string;
};

export type SendMessagePayload = {
  body: string;
  status?: TicketStatus;
};

export type TicketFilters = {
  page?: number;
  limit?: number;
  search?: string;
  status?: TicketStatus;
  category?: TicketCategory;
  priority?: TicketPriority;
  sort?: "newest" | "oldest";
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
  system: "عملکرد سامانه",
  bug: "گزارش خطا",
  account: "حساب کاربری",
  subscription: "اشتراک و پرداخت",
  customer: "مشتری",
  sales_opportunity: "فرصت فروش",
  proforma: "پیش‌فاکتور",
  action: "پیگیری",
  pricing: "قیمت‌گذاری",
  supply: "تامین",
  sms: "پیامک",
  workspace: "میزکار",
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
