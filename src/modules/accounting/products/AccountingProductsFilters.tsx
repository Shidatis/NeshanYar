"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { PRODUCT_STATUS_META, PRODUCT_TYPE_META } from "./products.types";

const TYPE_FILTER = createListFilter(
  "type",
  "نوع: همه انواع",
  Object.entries(PRODUCT_TYPE_META).map(([id, { label }]) => ({ id, label })),
);

const STATUS_FILTER = createListFilter(
  "status",
  "وضعیت: همه وضعیت‌ها",
  Object.entries(PRODUCT_STATUS_META).map(([id, { label }]) => ({
    id,
    label,
  })),
);

export default function AccountingProductsFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو براساس کد، نام یا واحد..."
      filters={[TYPE_FILTER, STATUS_FILTER]}
      sortFilterKey="sort"
    />
  );
}
