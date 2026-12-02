"use client";

import ListFiltersToolbar from "@/components/ListFiltersToolbar";

export default function ProductPricingFilters() {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو بر اساس عنوان محصول"
      filters={[]}
      sortFilterKey="sortDir"
    />
  );
}
