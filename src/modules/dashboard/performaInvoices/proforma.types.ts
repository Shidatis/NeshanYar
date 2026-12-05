import type { IBadgeColor } from "st/components/Badge";

export type ProformaStatus =
  "approved" | "expired" | "awaiting_response" | "registered";

export type ProformaSort = "newest" | "amount";

export type ProformaListItem = {
  id: string;
  code: string;
  codeLabel: string;
  title: string;
  customer?: { id: string; fullName: string; primaryPhone: string } | null;
  finalToman: number;
  status: ProformaStatus;
  statusLabel: string;
  validUntil: string;
  createdAt: string;
  isFinal: boolean;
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

export type ProformaDetailItem = {
  id: string;
  kind: string;
  kindLabel?: string;
  title: string;
  spec?: string;
  categoryLabel?: string;
  quantity: number;
  minimumQuantity?: number;
  unitPriceToman: number;
  lineTotalToman: number;
  priceCalculationId?: string | null;
  supplyId?: string | null;
  serviceId?: string | null;
  calculationInput?: unknown;
  calculationSnapshot?: unknown;
};

export type ProformaDetail = {
  id: string;
  code: string;
  codeLabel: string;
  title: string;
  status: ProformaStatus | string;
  statusLabel: string;
  nextAction?: { title: string; description: string } | null;
  customer?: { id: string; fullName: string; primaryPhone: string } | null;
  owner?: { id: string; fullName: string } | null;
  opportunity?: {
    id: string;
    title: string;
    stage?: string;
    stageLabel?: string;
    approximateValueToman?: number;
  } | null;
  validUntil?: string | null;
  paymentTerm?: {
    key: string;
    label: string;
    startPercent: number;
    endPercent: number;
  } | null;
  discountPercent?: number;
  description?: string | null;
  subtotalToman: number;
  discountToman: number;
  finalToman: number;
  items: ProformaDetailItem[];
  createdAt: string;
  updatedAt?: string;
};

export type ProformaDetailResponse = { data: ProformaDetail };

export const unwrapProformaDetail = (
  res?: ProformaDetailResponse | ProformaDetail | null,
): ProformaDetail | undefined => {
  if (!res) return undefined;
  return "data" in res ? res.data : res;
};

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
