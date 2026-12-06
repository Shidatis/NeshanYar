"use client";

import { SearchBar, SortToggle } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";

const SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

type Props = {
  search?: string;
  onSearchChange: (search?: string) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
};

/**
 * جستجو و سورت محلی — تا API مغایرت آماده شود بدون ListContainer کار می‌کند.
 * چیدمان هم‌راستا با ListFiltersToolbar.
 */
export default function AccountingFundBalanceDiscrepancyFilters({
  search,
  onSearchChange,
  sort,
  onSortChange,
}: Props) {
  return (
    <div className="@container w-full min-w-0">
      <div className="gap-8x @min-[40rem]:gap-16x flex w-full min-w-0 flex-col @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between">
        <div className="gap-8x @min-[40rem]:gap-16x flex min-w-0 flex-1 flex-col @min-[40rem]:flex-row @min-[40rem]:flex-wrap">
          <div className="w-full min-w-0 @min-[40rem]:min-w-[14rem] @min-[40rem]:flex-[1_1_18rem] @min-[40rem]:max-w-[24rem]">
            <SearchBar
              search={search}
              onSearchChange={onSearchChange}
              placeholder="جستجو براساس نام حساب"
              className="w-full min-w-0 flex-none"
              clear
            />
          </div>
        </div>
        <SortToggle
          sort={sort}
          onChange={onSortChange}
          SortItems={["newest", "oldest"]}
          SortLabels={SORT_LABELS}
          className="h-11 w-full shrink-0 justify-center @min-[40rem]:h-auto @min-[40rem]:w-auto"
        />
      </div>
    </div>
  );
}
