import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import type { IBadgeColor } from "st/components/Badge";

export type AdminDocumentStatus = "pending" | "approved" | "rejected";

export type AdminDocumentPlanCode =
  | "free"
  | "basic"
  | "advanced"
  | "professional";

export type AdminDocumentItem = {
  id: string;
  userName: string;
  workspaceName: string;
  phone: string;
  planCode: AdminDocumentPlanCode;
  planTitle: string;
  submittedAt: string;
  status: AdminDocumentStatus;
  statusLabel: string;
  calculationCount: number;
  fileName: string;
  fileSizeLabel: string;
  fileUrl: string | null;
};

export type AdminDocumentsSummary = {
  totalCount: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
};

export type AdminDocumentsListResponse = {
  data: {
    total: number;
    page: number;
    limit: number;
    items: AdminDocumentItem[];
    summary: AdminDocumentsSummary;
  };
};

export const ADMIN_DOCUMENT_STATUS_LABEL: Record<AdminDocumentStatus, string> = {
  pending: "در انتظار بررسی",
  approved: "تایید شده",
  rejected: "رد شده",
};

export const ADMIN_DOCUMENT_STATUS_COLOR: Record<
  AdminDocumentStatus,
  IBadgeColor
> = {
  pending: "warning",
  approved: "success",
  rejected: "error",
};

export const ADMIN_DOCUMENT_STATUS_OPTIONS: ComboOption[] = [
  { id: "pending", label: "در انتظار بررسی" },
  { id: "approved", label: "تایید شده" },
  { id: "rejected", label: "رد شده" },
];

export const ADMIN_DOCUMENT_PLAN_OPTIONS: ComboOption[] = [
  { id: "free", label: "۱۵ روز رایگان" },
  { id: "basic", label: "عادی" },
  { id: "advanced", label: "پیشرفته" },
  { id: "professional", label: "حرفه‌ای" },
];

export const getAdminDocumentStatusColor = (
  status: AdminDocumentStatus | string,
): IBadgeColor =>
  ADMIN_DOCUMENT_STATUS_COLOR[status as AdminDocumentStatus] ?? "neutral";
