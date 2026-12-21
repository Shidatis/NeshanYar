"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import {
  CHEQUE_STATUS_OPTIONS,
  CHEQUE_TYPE_OPTIONS,
} from "./cheques.types";

const TYPE_FILTER = createListFilter("type", "نوع: همه انواع", [
  ...CHEQUE_TYPE_OPTIONS,
]);

const STATUS_FILTER = createListFilter("status", "وضعیت: همه", [
  ...CHEQUE_STATUS_OPTIONS,
]);

export default function AccountingFundChequesFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="شماره چک، بانک، نام شخص یا شماره تماس"
      filters={[TYPE_FILTER, STATUS_FILTER]}
      sortFilterKey="sortDir"
    />
  );
}
