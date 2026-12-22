"use client";

import ListFiltersToolbar from "@/components/ListFiltersToolbar";

const AdminConsumptionFilters = () => (
  <ListFiltersToolbar
    searchPlaceholder="جستجو براساس نام کاربر یا نام میزکار"
    filters={[]}
    sortFilterKey="sort"
  />
);

export default AdminConsumptionFilters;
