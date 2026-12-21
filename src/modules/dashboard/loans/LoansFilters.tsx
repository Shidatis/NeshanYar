"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { useEffect, useMemo } from "react";
import { useListContainer } from "st/components/ListContainer";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";

const STATUS_FILTER = createListFilter("status", "وضعیت:همه وضعیت‌ها", [
  { id: "all", label: "همه وضعیت‌ها" },
  { id: "approved", label: "تایید شده" },
  { id: "rejected", label: "رد شده" },
  { id: "under_review", label: "در انتظار تایید" },
  { id: "disbursed", label: "پرداخت‌شده" },
  { id: "cancelled", label: "لغو شده" },
]);

const SORT_BY = {
  newest: "newest",
  amount: "amount",
} as const;

type LoanSortBy = (typeof SORT_BY)[keyof typeof SORT_BY];

const SORT_OPTIONS = {
  newest: "newest",
  amount: "amount_desc",
} as const satisfies Record<LoanSortBy, SortOption>;

const SORT_ITEMS: SortOption[] = [SORT_OPTIONS.newest, SORT_OPTIONS.amount];

const SORT_LABELS: Partial<Record<SortOption, string>> = {
  [SORT_OPTIONS.newest]: "جدیدترین",
  [SORT_OPTIONS.amount]: "بیشترین مبلغ",
};

const isLoanSortBy = (value: unknown): value is LoanSortBy =>
  value === SORT_BY.newest || value === SORT_BY.amount;

type LoanOptionsPlan = {
  id: string;
  name: string;
};

type LoanOptionsResponse = {
  data?: {
    plans?: LoanOptionsPlan[];
  };
};

const LoansFilters = () => {
  const { filters, setFilters } = useListContainer();
  const { data: optionsResponse } = useApiQuery<LoanOptionsResponse>({
    url: GetApi.loanOptions.url,
    queryKey: GetApi.loanOptions.key,
    hasToast: false,
  });

  const planFilter = useMemo(() => {
    const plans = optionsResponse?.data?.plans ?? [];
    return createListFilter("planId", "طرح: همه طرح‌ها", [
      { id: "all", label: "همه طرح‌ها" },
      ...plans.map((plan) => ({
        id: plan.id,
        label: plan.name,
      })),
    ]);
  }, [optionsResponse]);

  useEffect(() => {
    if (isLoanSortBy(filters.sortBy) || filters.sortBy == null) return;

    // Clear stale values like created_at / sortDir from older filter versions.
    setFilters({ sortBy: SORT_BY.newest, sortDir: undefined }, "add");
    // setFilters identity is not stable; only react to the sort value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.sortBy]);

  const sortBy: LoanSortBy = isLoanSortBy(filters.sortBy)
    ? filters.sortBy
    : SORT_BY.newest;

  return (
    <div className="px-16x w-full">
      <ListFiltersToolbar
        searchPlaceholder="جستجو براساس مشتری،مبلغ تسهیلات ..."
        filters={[STATUS_FILTER, planFilter]}
        sortItems={SORT_ITEMS}
        sortLabels={SORT_LABELS}
        sort={SORT_OPTIONS[sortBy]}
        onSortChange={(next) =>
          setFilters(
            {
              sortBy:
                next === SORT_OPTIONS.amount ? SORT_BY.amount : SORT_BY.newest,
              sortDir: undefined,
            },
            "add",
          )
        }
      />
    </div>
  );
};

export default LoansFilters;
