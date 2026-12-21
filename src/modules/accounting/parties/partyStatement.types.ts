export type PartyStatementAmount = string | number | null | undefined;

export const PARTY_STATEMENT_ENTRY_KINDS = [
  "opening",
  "invoice",
  "payment",
  "cheque",
  "cheque-status",
  "cheque-endorsement",
] as const;

export type PartyStatementEntryKind = (typeof PARTY_STATEMENT_ENTRY_KINDS)[number];

export const PARTY_STATEMENT_ENTRY_KIND_LABELS: Record<
  PartyStatementEntryKind,
  string
> = {
  opening: "مانده افتتاحیه",
  invoice: "فاکتور",
  payment: "دریافت / پرداخت",
  cheque: "چک",
  "cheque-status": "وضعیت چک",
  "cheque-endorsement": "واگذاری چک",
};

export const getPartyStatementEntryKindLabel = (
  kind: PartyStatementEntryKind,
): string => PARTY_STATEMENT_ENTRY_KIND_LABELS[kind];

export type PartyStatementEntry = {
  documentId: string;
  kind: PartyStatementEntryKind;
  date: string;
  number: string;
  title: string;
  accountName?: string | null;
  description?: string | null;
  debit: string;
  credit: string;
  balance: string;
  allocatedAmount?: string | null;
  unallocatedAmount?: string | null;
};

export type PartyStatement = {
  partyId: string;
  partyName: string;
  mobile: string;
  balance: string;
  salesAmount: string;
  salesReturnAmount: string;
  purchasesAmount: string;
  purchaseReturnAmount: string;
  receivedAmount: string;
  paidAmount: string;
  openReceivables: string;
  openPayables: string;
  unallocatedReceipts: string;
  unallocatedPayments: string;
  entries: PartyStatementEntry[];
  total: number;
};

export const PARTY_STATEMENT_DISCLAIMER =
  "مبنای این گزارش، فاکتورها و دریافت‌وپرداخت‌های ثبت‌شده است. تخصیص بیعانه گردش جدید ایجاد نمی‌کند. چک تا زمان ثبت دریافت یا پرداخت ناشی از تسویه، در این مانده لحاظ نمی‌شود. هزینه‌های مستقل و مانده افتتاحیه اشخاص در این مرحله وارد محاسبه نشده‌اند.";

export const PARTY_STATEMENT_INTRO =
  "تمام مبلغ‌ها به ریال هستند.«بدهکار» یعنی شخص به کسب‌وکار بدهکار است و «بستانکار» یعنی کسب‌وکار به شخص بدهکار است.";
