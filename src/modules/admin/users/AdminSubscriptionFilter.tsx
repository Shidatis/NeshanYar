"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import type { AdminSubscriptionsOptionsData } from "@/modules/admin/users/adminSubscriptions.types";
import { useMemo } from "react";
import { useListContainer } from "st/components/ListContainer";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";

const ADMIN_SUBSCRIPTION_SORTS = [
  "newest",
  "oldest",
  "name_asc",
  "name_desc",
] as const satisfies readonly SortOption[];

type AdminSubscriptionSort = (typeof ADMIN_SUBSCRIPTION_SORTS)[number];

const DEFAULT_SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
  name_asc: "نام میزکار (الفبا)",
  name_desc: "نام میزکار (معکوس)",
};

const isAdminSubscriptionSort = (
  value: unknown,
): value is AdminSubscriptionSort =>
  typeof value === "string" &&
  (ADMIN_SUBSCRIPTION_SORTS as readonly string[]).includes(value);

const AdminSubscriptionFilter = () => {
  const { filters, setFilters } = useListContainer();
  const { data: filtersData } = useApiQuery<{
    data?: AdminSubscriptionsOptionsData;
  }>({
    url: GetApi.adminSubscriptionsFilters.url,
    queryKey: GetApi.adminSubscriptionsFilters.key,
  });

  const options = filtersData?.data;

  const planScopeFilter = useMemo(
    () =>
      createListFilter(
        "planScope",
        "محدوده پلن: همه‌موارد",
        (options?.planScopes ?? [])
          .filter((item) => item.value !== "all")
          .map((item) => ({
            id: item.value,
            label: item.label,
          })),
      ),
    [options?.planScopes],
  );

  const bucketFilter = useMemo(
    () =>
      createListFilter(
        "bucket",
        "وضعیت: همه‌موارد",
        (options?.buckets ?? []).map((item) => ({
          id: item.value,
          label: item.label,
        })),
      ),
    [options?.buckets],
  );

  const planFilter = useMemo(
    () =>
      createListFilter(
        "planCode",
        "نوع اشتراک: همه‌موارد",
        (options?.plans ?? []).map((plan) => ({
          id: plan.code,
          label: plan.title,
        })),
      ),
    [options?.plans],
  );

  const sortItems = useMemo<SortOption[]>(() => {
    const sorts = options?.sorts ?? [];
    if (sorts.length === 0) return [...ADMIN_SUBSCRIPTION_SORTS];
    return sorts
      .map((item) => item.value)
      .filter((value): value is AdminSubscriptionSort =>
        isAdminSubscriptionSort(value),
      );
  }, [options?.sorts]);

  const sortLabels = useMemo(() => {
    const labels: Partial<Record<SortOption, string>> = {
      ...DEFAULT_SORT_LABELS,
    };
    for (const item of options?.sorts ?? []) {
      if (isAdminSubscriptionSort(item.value)) {
        labels[item.value] = item.label;
      }
    }
    return labels;
  }, [options?.sorts]);

  const sort: AdminSubscriptionSort = isAdminSubscriptionSort(filters.sort)
    ? filters.sort
    : "newest";

  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجو براساس نام میزکار، مالک، شماره تماس ..."
      filters={[planScopeFilter, bucketFilter, planFilter]}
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

export default AdminSubscriptionFilter;
