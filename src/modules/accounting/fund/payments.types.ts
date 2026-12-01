export type AccountingPayment = {
  id: string;
  /** تاریخ عملیات */
  operationDate: string;
  /** نوع سند / عملیات */
  type: string;
  partyName?: string | null;
  accountName?: string | null;
  amount?: number | null;
  description?: string | null;
  /** تاریخ ثبت سند */
  createdAt?: string | null;
  /** مسئول ثبت سند */
  createdByPhone?: string | null;
};

export const paymentTypeLabel = (type?: string | null) =>
  type?.trim() || "—";
