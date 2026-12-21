"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { PARTY_ROLE_META } from "./parties.types";

const ROLE_FILTER = createListFilter(
  "role",
  "نقش: همه نقش‌ها",
  Object.entries(PARTY_ROLE_META).map(([id, { label }]) => ({ id, label })),
);

export default function AccountingPartiesFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو براساس نام یا شماره تماس..."
      filters={[ROLE_FILTER]}
      sortFilterKey="sortDir"
    />
  );
}
