import type { IBadgeColor } from "st/components/Badge";

export type ProformaStatus =
  "approved" | "expired" | "awaiting_response" | "registered";

export type ProformaSort = "newest" | "amount";

export type ProformaListItem = {
  id: string;
  code: string;
  codeLabel: string;
  title: string;
  customer: { id: string; fullName: string; primaryPhone: string };
  finalToman: number;
  status: ProformaStatus;
  statusLabel: string;
  validUntil: string;
  createdAt: string;
};

export type ProformaListPayload = {
  items: ProformaListItem[];
  total: number;
  page: number;
  limit: number;
  summary: {
    totalCount: number;
    awaitingResponseCount: number;
    expiredCount: number;
  };
};

export type ProformaListResponse = { data: ProformaListPayload };

export const PROFORMA_STATUS_COLORS: Record<ProformaStatus, IBadgeColor> = {
  approved: "success",
  awaiting_response: "warning",
  expired: "error",
  registered: "info",
};

export const PROFORMA_STATUS_LABELS: Record<ProformaStatus, string> = {
  approved: "تایید",
  awaiting_response: "در انتظار پاسخ",
  expired: "منقضی شده",
  registered: "ثبت شده",
};
