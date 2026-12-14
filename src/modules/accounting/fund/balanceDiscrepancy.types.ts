import type { FundAccountType } from "./fund.types";

export type BalanceDiscrepancyResult = "matched" | "mismatched";

/** Item from GET /accounting/treasury-accounts/balance-discrepancies */
export type AccountingBalanceDiscrepancy = {
  id: string;
  name: string;
  type: FundAccountType | string;
  openingBalance?: string | number | null;
  bookBalance?: string | number | null;
  ledgerBalance?: string | number | null;
  difference?: string | number | null;
  result: BalanceDiscrepancyResult | string;
  matches?: boolean | null;
};

export type AccountingBalanceDiscrepancyList = {
  items: AccountingBalanceDiscrepancy[];
  total: number;
  checkedAt?: string | null;
};

export const BALANCE_DISCREPANCY_RESULT_META: Record<
  BalanceDiscrepancyResult,
  { label: string }
> = {
  matched: { label: "مطابقت دارد" },
  mismatched: { label: "مطابقت ندارد" },
};

export const getBalanceDiscrepancyResult = (
  result?: string | null,
): BalanceDiscrepancyResult | null => {
  if (result === "matched" || result === "mismatched") return result;
  return null;
};
