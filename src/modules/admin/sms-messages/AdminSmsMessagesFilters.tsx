"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { useMemo } from "react";
import { useListContainer } from "st/components/ListContainer";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import {
  ADMIN_SMS_REVIEW_STATUS_OPTIONS,
  type AdminSmsMessageOptionsResponse,
} from "./smsMessages.types";

const ADMIN_SMS_SORTS = ["newest", "oldest"] as const satisfies readonly SortOption[];
type AdminSmsSort = (typeof ADMIN_SMS_SORTS)[number];

const DEFAULT_SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

const isAdminSmsSort = (value: unknown): value is AdminSmsSort =>
  typeof value === "string" &&
  (ADMIN_SMS_SORTS as readonly string[]).includes(value);

const AdminSmsMessagesFilters = () => {
  const { filters, setFilters } = useListContainer();
  const { data: optionsResponse } = useApiQuery<AdminSmsMessageOptionsResponse>({
    url: GetApi.adminSmsMessageOptions.url,
    queryKey: GetApi.adminSmsMessageOptions.key,
    hasToast: false,
  });
  const options = optionsResponse?.data;

  const statusFilter = useMemo(() => {
    const statuses = options?.statuses ?? [];
    return createListFilter(
      "status",
      "وضعیت: همه موارد",
      statuses.length
        ? statuses.map((item) => ({ id: item.key, label: item.label }))
        : ADMIN_SMS_REVIEW_STATUS_OPTIONS,
    );
  }, [options?.statuses]);

  const sortItems = useMemo<SortOption[]>(() => {
    const sorts = options?.sorts ?? [];
    if (sorts.length === 0) return [...ADMIN_SMS_SORTS];
    return sorts
      .map((item) => item.key)
      .filter((value): value is AdminSmsSort => isAdminSmsSort(value));
  }, [options?.sorts]);

  const sortLabels = useMemo(() => {
    const labels: Partial<Record<SortOption, string>> = {
      ...DEFAULT_SORT_LABELS,
    };
    for (const item of options?.sorts ?? []) {
      if (isAdminSmsSort(item.key)) {
        labels[item.key] = item.label;
      }
    }
    return labels;
  }, [options?.sorts]);

  const sort: AdminSmsSort = isAdminSmsSort(filters.sort)
    ? filters.sort
    : "newest";

  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو بر اساس متن، کاربر یا میزکار..."
      filters={[statusFilter]}
      sortFilterKey="sort"
      sortItems={sortItems}
      sortLabels={sortLabels}
      sort={sort}
      onSortChange={(next) =>
        setFilters({ sort: next === "newest" ? undefined : next }, "add")
      }
    />
  );
};

export default AdminSmsMessagesFilters;
