"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import {
  CONTACT_US_READ_STATUS,
  CONTACT_US_SUBJECT_OPTIONS,
} from "./contactUs.types";

const SUBJECT_FILTER = createListFilter(
  "subject",
  "موضوع تماس: همه موارد",
  CONTACT_US_SUBJECT_OPTIONS,
);

const STATUS_FILTER = createListFilter("isRead", "وضعیت: همه موارد", [
  {
    id: CONTACT_US_READ_STATUS.unread.value,
    label: CONTACT_US_READ_STATUS.unread.label,
  },
  {
    id: CONTACT_US_READ_STATUS.read.value,
    label: CONTACT_US_READ_STATUS.read.label,
  },
]);

const AdminContactUsFilters = () => (
  <ListFiltersToolbar
    searchPlaceholder="جستجو بر اساس نام درخواست‌دهنده یا شماره تماس..."
    filters={[STATUS_FILTER, SUBJECT_FILTER]}
    sortFilterKey="sort"
  />
);

export default AdminContactUsFilters;
