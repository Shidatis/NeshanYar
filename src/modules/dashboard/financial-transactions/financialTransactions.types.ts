import type { IBadgeColor } from "st/components/Badge";

export type FinancialTransactionStatus = "pending" | "succeeded" | "failed";

export type FinancialTransactionType =
  | "wallet_topup"
  | "sms_credit"
  | "subscription"
  | "accounting_document_credit"
  | "proforma_credit";

export type FinancialTransaction = {
  id: string;
  publicCode: string;
  type: FinancialTransactionType;
  typeLabel: string;
  service: string;
  serviceLabel: string;
  status: FinancialTransactionStatus;
  statusLabel: string;
  amountToman: number;
  createdAt: string;
};

export type FinancialTransactionsSummary = {
  successfulAmountToman: number;
  successfulCount: number;
  failedCount: number;
  pendingCount: number;
};

export type FinancialTransactionsListResponse = {
  total: number;
  page: number;
  limit: number;
  summary: FinancialTransactionsSummary;
  items: FinancialTransaction[];
};

export type FinancialTransactionsResponse = {
  data: FinancialTransactionsListResponse;
};

export const FINANCIAL_TRANSACTION_STATUS_COLORS: Record<
  FinancialTransactionStatus,
  IBadgeColor
> = {
  pending: "warning",
  succeeded: "success",
  failed: "error",
};

/** Status filter labels; rows use backend `statusLabel`. */
export const FINANCIAL_TRANSACTION_STATUS_LABELS: Record<
  FinancialTransactionStatus,
  string
> = {
  pending: "در انتظار",
  succeeded: "موفق",
  failed: "ناموفق",
};

/** Type filter labels; rows use backend `typeLabel`. */
export const FINANCIAL_TRANSACTION_TYPE_LABELS: Record<
  FinancialTransactionType,
  string
> = {
  wallet_topup: "افزایش موجودی",
  sms_credit: "خرید اعتبار پیامکی",
  subscription: "خرید اشتراک",
  accounting_document_credit: "اعتبار اسناد",
  proforma_credit: "اعتبار پیش‌فاکتور",
};
