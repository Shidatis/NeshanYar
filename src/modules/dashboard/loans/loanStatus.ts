import type { IBadgeColor } from "st/components/Badge";

export type LoanStatus = "under_review" | "approved" | "rejected" | "disbursed";

export const loanStatusLabel = (status: string): string => {
  switch (status) {
    case "under_review":
      return "در انتظار تایید";
    case "approved":
      return "پذیرفته شده";
    case "rejected":
      return "رد شده";
    case "disbursed":
      return "دریافت شده";
    default:
      return status;
  }
};

export const loanStatusBadgeColor = (status: string): IBadgeColor => {
  switch (status) {
    case "under_review":
      return "warning";
    case "approved":
      return "info";
    case "rejected":
      return "error";
    case "disbursed":
      return "success";
    default:
      return "neutral";
  }
};
