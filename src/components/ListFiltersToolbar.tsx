"use client";

import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";

const ALL_FILTER_OPTION_ID = "all";

export type ListFilterConfig = {
  /** ListContainer filter key sent to the backend, e.g. `status` */
  key: string;
  title: string;
  items: ComboOption[];
};

/** Builds a filter whose first item («title») clears it. */
export const createListFilter = (
  key: string,
  title: string,
  options: ComboOption[],
): ListFilterConfig => ({
  key,
  title,
  items: [{ id: ALL_FILTER_OPTION_ID, label: title }, ...options],
});

const SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

type Props = {
  searchPlaceholder: string;
  filters: ListFilterConfig[];
  sortFilterKey?: "sort" | "sortDir";
};

/**
 * Search + dropdown filters + newest/oldest sort bound to `ListContainer` filters
 * (`search`, each filter `key`, `sortDir`). Every control is its own row below md,
 * filters and sort share a 2-col grid from md, and one wrapping row from lg.
 */
const ListFiltersToolbar = ({
  searchPlaceholder,
  filters: filterConfigs,
  sortFilterKey = "sortDir",
}: Props) => {
  const { filters, setFilters } = useListContainer();
  const sort: SortOption =
    sortFilterKey === "sort"
      ? filters.sort === "oldest"
        ? "oldest"
        : "newest"
      : filters.sortDir === "asc"
        ? "oldest"
        : "newest";

  return (
    <div className="gap-8x md:gap-16x flex flex-col lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
      <SearchBar
        search={typeof filters.search === "string" ? filters.search : undefined}
        onSearchChange={(search) => setFilters({ search }, "add")}
        placeholder={searchPlaceholder}
        className="lg:max-w-[300px]"
        clear
      />
      <div className="gap-8x md:gap-16x grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
        {filterConfigs.map(({ key, title, items }) => {
          const value = filters[key];
          return (
            <div key={key} className="min-w-0 lg:w-[220px]">
              <FilterDropDown
                title={title}
                items={items}
                value={typeof value === "string" ? value : null}
                onChange={(option) =>
                  setFilters(
                    {
                      [key]:
                        option?.id == null || option.id === ALL_FILTER_OPTION_ID
                          ? undefined
                          : String(option.id),
                    },
                    "add",
                  )
                }
                className="min-w-0 [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
              />
            </div>
          );
        })}
        <SortToggle
          sort={sort}
          onChange={(next) =>
            setFilters(
              {
                [sortFilterKey]:
                  sortFilterKey === "sort"
                    ? next
                    : next === "oldest"
                      ? "asc"
                      : "desc",
              },
              "add",
            )
          }
          SortItems={["newest", "oldest"]}
          SortLabels={SORT_LABELS}
          className="w-full min-w-0 justify-center max-lg:h-11 lg:w-auto"
        />
      </div>
    </div>
  );
};

export default ListFiltersToolbar;
