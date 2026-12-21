"use client";

import ListFiltersToolbar from "@/components/ListFiltersToolbar";

export default function AccountingFundAccountsFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو براساس نام حساب"
      filters={[]}
      sortFilterKey="sortDir"
    />
  );
}
