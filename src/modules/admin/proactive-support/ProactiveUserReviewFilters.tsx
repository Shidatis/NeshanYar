"use client";

import ListFiltersToolbar from "@/components/ListFiltersToolbar";

const ProactiveUserReviewFilters = () => {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو خطا یا سیگنال ..."
      filters={[]}
      sortFilterKey="sort"
    />
  );
};

export default ProactiveUserReviewFilters;
