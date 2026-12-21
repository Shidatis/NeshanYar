"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { useMemo } from "react";
import { useListContainer } from "st/components/ListContainer";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";

type ValueLabelOption = {
  value: string;
  label: string;
};

type AdminUserPlanOption = {
  code: string;
  title: string;
};

type AdminUsersFiltersData = {
  data?: {
    accountStatuses?: ValueLabelOption[];
    subscriptionBuckets?: ValueLabelOption[];
    plans?: AdminUserPlanOption[];
    sorts?: ValueLabelOption[];
  };
};

const ADMIN_USER_SORTS = [
  "newest",
  "oldest",
  "name_asc",
  "name_desc",
] as const satisfies readonly SortOption[];

type AdminUserSort = (typeof ADMIN_USER_SORTS)[number];

const DEFAULT_SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
  name_asc: "نام (الفبا)",
  name_desc: "نام (معکوس)",
};

const isAdminUserSort = (value: unknown): value is AdminUserSort =>
  typeof value === "string" &&
  (ADMIN_USER_SORTS as readonly string[]).includes(value);

const AdminUserFilter = () => {
  const { filters, setFilters } = useListContainer();
  const { data: filtersData } = useApiQuery<AdminUsersFiltersData>({
    url: GetApi.adminUsersFilters.url,
    queryKey: GetApi.adminUsersFilters.key,
  });

  const statusFilter = useMemo(
    () =>
      createListFilter(
        "accountStatus",
        "وضعیت‌ها: همه‌موارد",
        (filtersData?.data?.accountStatuses ?? []).map((item) => ({
          id: item.value,
          label: item.label,
        })),
      ),
    [filtersData?.data?.accountStatuses],
  );

  const subscriptionFilter = useMemo(
    () =>
      createListFilter(
        "subscriptionBucket",
        "مدت اشتراک: همه‌موارد",
        (filtersData?.data?.subscriptionBuckets ?? []).map((item) => ({
          id: item.value,
          label: item.label,
        })),
      ),
    [filtersData?.data?.subscriptionBuckets],
  );

  const planFilter = useMemo(
    () =>
      createListFilter(
        "planCode",
        "نوع اشتراک: همه‌موارد",
        (filtersData?.data?.plans ?? []).map((plan) => ({
          id: plan.code,
          label: plan.title,
        })),
      ),
    [filtersData?.data?.plans],
  );

  const sortItems = useMemo<SortOption[]>(() => {
    const sorts = filtersData?.data?.sorts ?? [];
    if (sorts.length === 0) return [...ADMIN_USER_SORTS];
    return sorts
      .map((item) => item.value)
      .filter((value): value is AdminUserSort => isAdminUserSort(value));
  }, [filtersData?.data?.sorts]);

  const sortLabels = useMemo(() => {
    const labels: Partial<Record<SortOption, string>> = {
      ...DEFAULT_SORT_LABELS,
    };
    for (const item of filtersData?.data?.sorts ?? []) {
      if (isAdminUserSort(item.value)) {
        labels[item.value] = item.label;
      }
    }
    return labels;
  }, [filtersData?.data?.sorts]);

  const sort: AdminUserSort = isAdminUserSort(filters.sort)
    ? filters.sort
    : "newest";

  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو براساس نام، شماره تماس ..."
      filters={[statusFilter, subscriptionFilter, planFilter]}
      sortFilterKey="sort"
      sortItems={sortItems}
      sortLabels={sortLabels}
      sort={sort}
      onSortChange={(next) =>
        setFilters(
          { sort: next === "newest" ? undefined : next },
          "add",
        )
      }
    />
  );
};

export default AdminUserFilter;
