import type { IBadgeColor } from "st/components/Badge";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";

export type AdminDocumentStatus = "pending" | "approved" | "rejected";

export type AdminUserDocumentListItem = {
  userId: string;
  fullName: string;
  workspaceId: string | null;
  workspaceName: string;
  planCode: string | null;
  planTitle: string;
  isTrial: boolean;
  submittedAt: string;
  status: AdminDocumentStatus;
};

export type AdminUserDocumentFile = {
  url: string;
  fileName: string;
};

export type AdminUserDocumentDetail = AdminUserDocumentListItem & {
  phone: string;
  priceCalculationCount: number;
  document: AdminUserDocumentFile;
};

export type AdminUserDocumentSummary = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
};

export type AdminUserDocumentsListResponse = {
  data: {
    total: number;
    page: number;
    limit: number;
    items: AdminUserDocumentListItem[];
    summary: AdminUserDocumentSummary;
  };
};

export type AdminUserDocumentDetailResponse = {
  data: AdminUserDocumentDetail;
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
  { id: "trial", label: "۱۵ روز رایگان" },
  { id: "free", label: "رایگان" },
  { id: "basic", label: "عادی" },
  { id: "advanced", label: "پیشرفته" },
  { id: "professional", label: "حرفه‌ای" },
];

export const getAdminDocumentStatusColor = (
  status: AdminDocumentStatus | string,
): IBadgeColor =>
  ADMIN_DOCUMENT_STATUS_COLOR[status as AdminDocumentStatus] ?? "neutral";

export const getAdminDocumentStatusLabel = (status: AdminDocumentStatus | string) =>
  ADMIN_DOCUMENT_STATUS_LABEL[status as AdminDocumentStatus] ?? status;
