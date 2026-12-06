export type PaymentType = "receipt" | "disbursement";

export type PaymentPurpose =
  | "unspecified"
  | "customer_receipt"
  | "other_receipt"
  | "owner_contribution"
  | "loan_received"
  | "supplier_payment"
  | "operating_expense"
  | "owner_withdrawal"
  | "loan_repayment"
  | "other_payment";

export type AccountingPayment = {
  id: string;
  /** تاریخ عملیات */
  date: string;
  /** نوع سند / عملیات */
  type: string;
  partyName?: string | null;
  amount?: number | null;
  description?: string | null;
  /** تاریخ ثبت سند */
  createdAt?: string | null;
  /** مسئول ثبت سند */
  createdByPhone?: string | null;
};

export type PaymentDestinationLineBody = {
  treasuryAccountId: string;
  amount: number;
};

export type CreatePaymentBody = {
  type: PaymentType;
  purpose: PaymentPurpose;
  date: string;
  amount: number;
  partyId: string;
  lines: PaymentDestinationLineBody[];
  description?: string;
};

export const PAYMENT_TYPE_OPTIONS = [
  { id: "receipt" as const, label: "دریافت" },
  { id: "disbursement" as const, label: "پرداخت" },
];

export const PAYMENT_PURPOSE_META: Record<PaymentPurpose, { label: string }> = {
  unspecified: { label: "نامشخص" },
  customer_receipt: { label: "دریافت از مشتری / تسویه فروش" },
  other_receipt: { label: "سایر دریافت‌ها" },
  owner_contribution: { label: "آورده مالک" },
  loan_received: { label: "دریافت وام" },
  supplier_payment: { label: "پرداخت به تامین‌کننده" },
  operating_expense: { label: "هزینه عملیاتی" },
  owner_withdrawal: { label: "برداشت مالک" },
  loan_repayment: { label: "بازپرداخت وام" },
  other_payment: { label: "سایر پرداخت‌ها" },
};

const RECEIPT_PURPOSES: PaymentPurpose[] = [
  "unspecified",
  "customer_receipt",
  "other_receipt",
  "owner_contribution",
  "loan_received",
];

const DISBURSEMENT_PURPOSES: PaymentPurpose[] = [
  "unspecified",
  "supplier_payment",
  "operating_expense",
  "owner_withdrawal",
  "loan_repayment",
  "other_payment",
];

export const paymentPurposeOptions = (type?: string | null) => {
  const ids =
    type === "disbursement" ? DISBURSEMENT_PURPOSES : RECEIPT_PURPOSES;
  return ids.map((id) => ({
    id,
    label: PAYMENT_PURPOSE_META[id].label,
  }));
};

export const paymentTypeLabel = (type?: string | null) => {
  if (type === "receipt") return "دریافت";
  if (type === "disbursement") return "پرداخت";
  return type?.trim() || "—";
};
