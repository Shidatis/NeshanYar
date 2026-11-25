export type PartyLedgerAmount = number | "settled";

export type PartyLedgerSummary = {
  netBalance: PartyLedgerAmount;
  openSalesReceivables: PartyLedgerAmount;
  openPurchasePayables: PartyLedgerAmount;
  unallocatedReceipts: PartyLedgerAmount;
  /** Left-column settled payables row in the top panel (design duplicate label). */
  openPurchasePayablesSettled: PartyLedgerAmount;
  netSalesFromReturns: PartyLedgerAmount;
  netPurchasesFromReturns: PartyLedgerAmount;
  openPurchasePayablesDetail: PartyLedgerAmount;
  totalReceived: PartyLedgerAmount;
  totalPaid: PartyLedgerAmount;
};

export type PartyLedgerEntry = {
  id: string;
  date: string;
  document: string;
  phone: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  balanceSide: "debit" | "credit";
};

export const PARTY_LEDGER_DISCLAIMER =
  "مبنای این گزارش، فاکتورها و دریافت‌وپرداخت‌های ثبت‌شده است. تخصیص بیعانه گردش جدید ایجاد نمی‌کند. چک تا زمان ثبت دریافت یا پرداخت ناشی از تسویه، در این مانده لحاظ نمی‌شود. هزینه‌های مستقل و مانده افتتاحیه اشخاص در این مرحله وارد محاسبه نشده‌اند.";
export const PARTY_LEDGER_INTRO =
  "تمام مبلغ‌ها به ریال هستند.«بدهکار» یعنی شخص به کسب‌وکار بدهکار است و «بستانکار» یعنی کسب‌وکار به شخص بدهکار است.";
/** Static mock — same shape for every party until the API exists. */
export const PARTY_LEDGER_SUMMARY: PartyLedgerSummary = {
  netBalance: "settled",
  openSalesReceivables: 0,
  openPurchasePayables: 0,
  unallocatedReceipts: 0,
  openPurchasePayablesSettled: "settled",
  netSalesFromReturns: 0,
  netPurchasesFromReturns: 0,
  openPurchasePayablesDetail: 0,
  totalReceived: 0,
  totalPaid: 0,
};

export const PARTY_LEDGER_ENTRIES: PartyLedgerEntry[] = [
  {
    id: "1",
    date: "1405/07/15",
    document: "-",
    phone: "0911234567",
    description: "توضیحات",
    debit: 0,
    credit: 35_300_000,
    balance: 29_300_000,
    balanceSide: "debit",
  },
  {
    id: "2",
    date: "1405/07/09",
    document: "-",
    phone: "0911234567",
    description: "توضیحات",
    debit: 0,
    credit: 20_500_000,
    balance: 29_300_000,
    balanceSide: "debit",
  },
  {
    id: "3",
    date: "1405/07/02",
    document: "-",
    phone: "0911234567",
    description: "توضیحات",
    debit: 0,
    credit: 29_300_000,
    balance: 29_300_000,
    balanceSide: "debit",
  },
  {
    id: "4",
    date: "1405/06/28",
    document: "-",
    phone: "0911234567",
    description: "توضیحات",
    debit: 0,
    credit: 10_000_000,
    balance: 10_000_000,
    balanceSide: "debit",
  },
  {
    id: "5",
    date: "1405/06/20",
    document: "-",
    phone: "0911234567",
    description: "توضیحات",
    debit: 0,
    credit: 29_300_000,
    balance: 29_300_000,
    balanceSide: "debit",
  },
  {
    id: "6",
    date: "1405/06/12",
    document: "-",
    phone: "0911234567",
    description: "توضیحات",
    debit: 0,
    credit: 10_000_000,
    balance: 10_000_000,
    balanceSide: "debit",
  },
];
