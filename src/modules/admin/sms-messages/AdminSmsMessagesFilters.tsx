"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { ADMIN_SMS_REVIEW_STATUS_OPTIONS } from "./smsMessages.types";

const STATUS_FILTER = createListFilter(
  "status",
  "وضعیت: همه موارد",
  ADMIN_SMS_REVIEW_STATUS_OPTIONS,
);

const AdminSmsMessagesFilters = () => (
  <ListFiltersToolbar
    searchPlaceholder="جستجو بر اساس متن، کاربر یا میزکار..."
    filters={[STATUS_FILTER]}
    sortFilterKey="sort"
  />
);

export default AdminSmsMessagesFilters;
