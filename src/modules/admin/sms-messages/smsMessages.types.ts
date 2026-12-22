import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import type { IBadgeColor } from "st/components/Badge";

export type AdminSmsReviewStatus = "pending" | "approved" | "rejected";

export type AdminSmsMessageStatus =
  | "pending_review"
  | "scheduled"
  | "sending"
  | "sent"
  | "partial"
  | "failed"
  | "rejected"
  | "cancelled";

export type AdminSmsMessageItem = {
  id: string;
  body: string;
  userId: string | null;
  userName: string;
  workspaceId: string;
  workspaceName: string;
  reviewStatus: AdminSmsReviewStatus;
  reviewStatusLabel: string;
  status: AdminSmsMessageStatus | string;
  createdAt: string;
};

export type AdminSmsMessageDetail = AdminSmsMessageItem & {
  title: string;
  recipientCount: number;
  scheduledAt: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
  canReview: boolean;
};

export type AdminSmsMessagesListResponse = {
  data: {
    total: number;
    page: number;
    limit: number;
    items: AdminSmsMessageItem[];
    summary: {
      totalCount: number;
      pendingCount: number;
      approvedCount: number;
      rejectedCount: number;
    };
  };
};

export type AdminSmsMessageDetailResponse = {
  data: AdminSmsMessageDetail;
};

export type AdminSmsMessageOption = {
  key: string;
  label: string;
};

export type AdminSmsMessageOptionsResponse = {
  data: {
    statuses: AdminSmsMessageOption[];
    sorts: AdminSmsMessageOption[];
  };
};

export const ADMIN_SMS_REVIEW_STATUS_OPTIONS: ComboOption[] = [
  { id: "pending", label: "در انتظار تایید" },
  { id: "approved", label: "تایید شده" },
  { id: "rejected", label: "رد شده" },
];

export const ADMIN_SMS_REVIEW_STATUS_COLOR: Record<
  AdminSmsReviewStatus,
  IBadgeColor
> = {
  pending: "warning",
  approved: "success",
  rejected: "error",
};

export const getAdminSmsReviewStatusColor = (
  status: AdminSmsReviewStatus | string,
): IBadgeColor =>
  ADMIN_SMS_REVIEW_STATUS_COLOR[status as AdminSmsReviewStatus] ?? "neutral";
