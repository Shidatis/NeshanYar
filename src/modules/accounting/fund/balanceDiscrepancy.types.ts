import type { FundAccountType } from "./fund.types";

export type BalanceDiscrepancyResult = "matched" | "mismatched";

export type AccountingBalanceDiscrepancy = {
  id: string;
  name: string;
  /** فقط صندوق و بانک در این گزارش */
  type: Extract<FundAccountType, "cash" | "bank">;
  openingBalance: number;
  calculatedBalance: number;
  turnoverBalance: number;
  difference: number;
  result: BalanceDiscrepancyResult;
  createdAt: string;
};

export const BALANCE_DISCREPANCY_RESULT_META: Record<
  BalanceDiscrepancyResult,
  { label: string }
> = {
  matched: { label: "مطابقت دارد" },
  mismatched: { label: "مطابقت ندارد" },
};

/** دادهٔ موقت تا API مغایرت مانده‌ها آماده شود. */
export const MOCK_BALANCE_DISCREPANCIES: AccountingBalanceDiscrepancy[] = [
  {
    id: "bd-saman",
    name: "سامان",
    type: "bank",
    openingBalance: 100_000_000,
    calculatedBalance: 100_000_000,
    turnoverBalance: 100_000_000,
    difference: 0,
    result: "matched",
    createdAt: "2026-12-05T10:00:00.000Z",
  },
  {
    id: "bd-melli",
    name: "ملی",
    type: "cash",
    openingBalance: 40_000_000,
    calculatedBalance: 40_000_000,
    turnoverBalance: 20_000_000,
    difference: 20_000_000,
    result: "mismatched",
    createdAt: "2026-12-04T10:00:00.000Z",
  },
];
