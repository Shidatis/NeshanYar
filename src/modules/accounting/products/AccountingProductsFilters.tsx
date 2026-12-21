"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import {
  PRODUCT_ACTIVE_OPTIONS,
  PRODUCT_SERVICE_OPTIONS,
} from "./products.types";

const TYPE_FILTER = createListFilter("isService", "نوع: همه انواع", [
  ...PRODUCT_SERVICE_OPTIONS,
]);

const STATUS_FILTER = createListFilter("isActive", "وضعیت: همه وضعیت‌ها", [
  ...PRODUCT_ACTIVE_OPTIONS,
]);

export default function AccountingProductsFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو براساس کد، نام یا واحد..."
      filters={[TYPE_FILTER, STATUS_FILTER]}
      sortFilterKey="sortDir"
    />
  );
}
