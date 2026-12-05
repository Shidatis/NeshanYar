"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";

const ROLE_FILTER = createListFilter("role", "نقش کاربر: همه نقش‌ها", [
  { id: "manager", label: "مدیر" },
  { id: "salesperson", label: "فروشنده" },
  { id: "accountant", label: "حسابدار" },
]);

export default function AccountingUserFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جست‌وجو بر اساس نام"
      filters={[ROLE_FILTER]}
      sortFilterKey="sortDir"
    />
  );
}
