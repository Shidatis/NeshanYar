import type { IBadgeColor } from "st/components/Badge";

export type LoanStatus =
  | "draft"
  | "under_review"
  | "approved"
  | "rejected"
  | "disbursed"
  | "cancelled";

/** API may return snake_case or camelCase status values. */
export const normalizeLoanStatus = (
  status?: string | null,
): LoanStatus | string => {
  switch (status) {
    case "draft":
      return "draft";
    case "under_review":
    case "underReview":
      return "under_review";
    case "approved":
    case "accepted":
      return "approved";
    case "rejected":
      return "rejected";
    case "disbursed":
      return "disbursed";
    case "cancelled":
    case "canceled":
      return "cancelled";
    default:
      return status ?? "";
  }
};

export const isLoanUnderReview = (status?: string | null): boolean =>
  normalizeLoanStatus(status) === "under_review";

/** Admin can approve/reject only while the request is still open. */
export const canDecideLoanStatus = (status?: string | null): boolean => {
  const normalized = normalizeLoanStatus(status);
  return normalized === "draft" || normalized === "under_review";
};

export const loanStatusLabel = (status: string): string => {
  switch (normalizeLoanStatus(status)) {
    case "under_review":
      return "در انتظار تایید";
    case "approved":
      return "پذیرفته شده";
    case "rejected":
      return "رد شده";
    case "disbursed":
      return "دریافت شده";
    case "cancelled":
      return "لغو شده";
    case "draft":
      return "پیش نویس";
    default:
      return status;
  }
};

export const loanStatusBadgeColor = (status: string): IBadgeColor => {
  switch (normalizeLoanStatus(status)) {
    case "under_review":
      return "warning";
    case "approved":
      return "info";
    case "rejected":
      return "error";
    case "disbursed":
      return "success";
    case "cancelled":
      return "error";
    case "draft":
      return "neutral";
    default:
      return "neutral";
  }
};
