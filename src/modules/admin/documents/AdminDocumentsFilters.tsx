"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import {
  ADMIN_DOCUMENT_PLAN_OPTIONS,
  ADMIN_DOCUMENT_STATUS_OPTIONS,
} from "./documents.types";

const PLAN_FILTER = createListFilter(
  "planCode",
  "طرح اشتراک‌ها: همه موارد",
  ADMIN_DOCUMENT_PLAN_OPTIONS,
);

const STATUS_FILTER = createListFilter(
  "status",
  "وضعیت: همه موارد",
  ADMIN_DOCUMENT_STATUS_OPTIONS,
);

const AdminDocumentsFilters = () => (
  <ListFiltersToolbar
    searchPlaceholder="جستجو براساس نام کاربر یا نام میزکار"
    filters={[PLAN_FILTER, STATUS_FILTER]}
    sortFilterKey="sort"
  />
);

export default AdminDocumentsFilters;
