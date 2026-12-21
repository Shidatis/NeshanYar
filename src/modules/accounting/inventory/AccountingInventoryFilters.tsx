"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { INVENTORY_ACTIVE_OPTIONS } from "./inventory.types";

const STATUS_FILTER = createListFilter("isActive", "وضعیت: همه وضعیت‌ها", [
  ...INVENTORY_ACTIVE_OPTIONS,
]);

export default function AccountingInventoryFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو براساس نام کالا..."
      filters={[STATUS_FILTER]}
      sortFilterKey="sort"
    />
  );
}
