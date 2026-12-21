import type { IBadgeColor } from "st/components/Badge";

export type FundAccountType = "cash" | "bank" | "petty_cash";

export type AccountingFundAccount = {
  id: string;
  name: string;
  type: FundAccountType;
  balance?: number | null;
  openingBalance?: number | null;
  openingBalanceDate?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  updatedByName?: string | null;
};

export type AccountingFundSummary = {
  accounts: number;
  receipts: number;
  payments: number;
  cheques: number;
};

export type CreateFundAccountBody = {
  name: string;
  type: FundAccountType;
  openingBalance: number;
  openingBalanceDate: string;
};

export type FundLedgerKind = "receipt" | "disbursement" | "transfer";

export type AccountingFundLedgerEntry = {
  id?: string;
  date: string;
  kind?: FundLedgerKind | string | null;
  description?: string | null;
  inflow?: number | null;
  outflow?: number | null;
  balance?: number | null;
};

export const FUND_LEDGER_KIND_META: Record<FundLedgerKind, { label: string }> =
  {
    receipt: { label: "دریافت" },
    disbursement: { label: "پرداخت" },
    transfer: { label: "انتقال" },
  };

export const FUND_LEDGER_KIND_OPTIONS = (
  Object.keys(FUND_LEDGER_KIND_META) as FundLedgerKind[]
).map((id) => ({
  id,
  label: FUND_LEDGER_KIND_META[id].label,
}));

export const fundLedgerKindLabel = (kind?: string | null) => {
  if (kind === "receipt" || kind === "disbursement" || kind === "transfer") {
    return FUND_LEDGER_KIND_META[kind].label;
  }
  return kind?.trim() || "—";
};

export const FUND_ACCOUNT_TYPE_META: Record<
  FundAccountType,
  { label: string; color: IBadgeColor }
> = {
  bank: { label: "بانک", color: "primary" },
  cash: { label: "صندوق", color: "accent" },
  petty_cash: { label: "تنخواه", color: "success" },
};

export const FUND_ACCOUNT_TYPE_OPTIONS = (
  Object.keys(FUND_ACCOUNT_TYPE_META) as FundAccountType[]
).map((id) => ({
  id,
  label: FUND_ACCOUNT_TYPE_META[id].label,
}));

export const getFundAccountType = (
  type?: string | null,
): FundAccountType | null => {
  if (type === "cash" || type === "bank" || type === "petty_cash") return type;
  return null;
};
