"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { CHEQUE_STATUS_OPTIONS } from "./cheques.types";
import { FUND_ACCOUNT_TYPE_OPTIONS } from "./fund.types";

const ACCOUNT_TYPE_FILTER = createListFilter(
  "accountType",
  "نوع حساب: همه انواع",
  [...FUND_ACCOUNT_TYPE_OPTIONS],
);

const STATUS_FILTER = createListFilter("status", "وضعیت: همه", [
  ...CHEQUE_STATUS_OPTIONS,
]);

export default function AccountingFundChequesFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="شماره چک، بانک، نام شخص یا شماره تماس"
      filters={[ACCOUNT_TYPE_FILTER, STATUS_FILTER]}
      sortFilterKey="sortDir"
    />
  );
}
