"use client";

import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";

type UsersFilterId = "newest" | "signals" | "errors";

const FILTERS: {
  id: UsersFilterId;
  sort: SortOption;
  label: string;
}[] = [
  { id: "newest", sort: "newest", label: "جدیدترین" },
  { id: "signals", sort: "most_projects", label: "بیشترین سیگنال" },
  { id: "errors", sort: "highest_purchase", label: "بیشترین خطا" },
];

const ProactiveUsersFilters = () => {
  const { filters, setFilters } = useListContainer();
  const issue = typeof filters.issue === "string" ? filters.issue : undefined;
  const active: UsersFilterId =
    issue === "signals" ? "signals" : issue === "errors" ? "errors" : "newest";

  const applyFilter = (id: UsersFilterId) => {
    if (id === "signals") {
      setFilters({ sort: "newest", issue: "signals" }, "add");
      return;
    }
    if (id === "errors") {
      setFilters({ sort: "newest", issue: "errors" }, "add");
      return;
    }
    setFilters({ sort: "newest", issue: undefined }, "add");
  };

  return (
    <div className="@container w-full min-w-0">
      <div className="gap-8x @min-[40rem]:gap-16x flex w-full min-w-0 flex-col @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between">
        <div className="w-full min-w-0 @min-[40rem]:max-w-[24rem] @min-[40rem]:min-w-[14rem] @min-[40rem]:flex-[1_1_18rem]">
          <SearchBar
            search={
              typeof filters.search === "string" ? filters.search : undefined
            }
            onSearchChange={(search) => setFilters({ search }, "add")}
            placeholder="جستجو خطا، سیگنال یا کاربر"
            className="w-full min-w-0 flex-none"
            clear
          />
        </div>
        <div
          role="group"
          aria-label="فیلتر کاربران"
          className="gap-8x flex w-full min-w-0 flex-col @min-[40rem]:w-auto @min-[40rem]:flex-row"
        >
          {FILTERS.map((filter) => (
            <SortToggle
              key={filter.id}
              sort={filter.sort}
              isActive={active === filter.id}
              SortItems={[filter.sort]}
              SortLabels={{ [filter.sort]: filter.label }}
              onChange={() => applyFilter(filter.id)}
              className="h-11 w-full shrink-0 justify-center @min-[40rem]:h-auto @min-[40rem]:w-auto"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProactiveUsersFilters;
