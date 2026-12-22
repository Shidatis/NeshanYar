"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { ADMIN_USER_CONSUMPTION_PLAN_OPTIONS } from "./userConsumption.types";

const PLAN_FILTER = createListFilter(
  "planCode",
  "طرح اشتراک‌ها: همه موارد",
  ADMIN_USER_CONSUMPTION_PLAN_OPTIONS,
);

const AdminUserConsumptionFilters = () => (
  <ListFiltersToolbar
    searchPlaceholder="جستجو براساس نام کاربر یا نام میزکار"
    filters={[PLAN_FILTER]}
    sortFilterKey="sort"
  />
);

export default AdminUserConsumptionFilters;
