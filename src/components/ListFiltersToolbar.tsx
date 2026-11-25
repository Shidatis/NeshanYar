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
  items: [ ...options],
});

const DEFAULT_SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

type Props = {
  searchPlaceholder: string;
  filters: ListFilterConfig[];
  sortFilterKey?: "sort" | "sortDir";
  sortItems?: SortOption[];
  sortLabels?: Partial<Record<SortOption, string>>;
  /** Controlled sort when API values are not the default newest/oldest mapping */
  sort?: SortOption;
  onSortChange?: (sort: SortOption) => void;
};

/**
 * Search + dropdown filters + sort bound to `ListContainer`.
 *
 * Layout rule (same for 0…n filters):
 * - Search and filters stay in one group and wrap beside each other
 * - Sort stays on the opposite side from `md` up
 * - Below `md`, every control is full-width stacked
 */
const ListFiltersToolbar = ({
  searchPlaceholder,
  filters: filterConfigs,
  sortFilterKey = "sortDir",
  sortItems = ["newest", "oldest"],
  sortLabels = DEFAULT_SORT_LABELS,
  sort: sortProp,
  onSortChange,
}: Props) => {
  const { filters, setFilters } = useListContainer();
  const sort: SortOption =
    sortProp ??
    (sortFilterKey === "sort"
      ? filters.sort === "oldest"
        ? "oldest"
        : "newest"
      : filters.sortDir === "asc"
        ? "oldest"
        : "newest");

  return (
    <div className="gap-8x md:gap-16x flex flex-col md:flex-row md:items-center md:justify-between">
      <div className="gap-8x md:gap-16x flex min-w-0 flex-col sm:flex-row sm:flex-wrap sm:items-center">
        <SearchBar
          search={
            typeof filters.search === "string" ? filters.search : undefined
          }
          onSearchChange={(search) => setFilters({ search }, "add")}
          placeholder={searchPlaceholder}
          className="w-full min-w-0 sm:max-w-[300px] sm:shrink-0 md:max-w-[400px] lg:max-w-[500px] xl:max-w-[600px]"
          clear
        />
        {filterConfigs.map(({ key, title, items }) => {
          const value = filters[key];
          return (
            <div key={key} className="w-full min-w-0 sm:w-[220px]">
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
      </div>
      <SortToggle
        sort={sort}
        onChange={(next) => {
          if (onSortChange) {
            onSortChange(next);
            return;
          }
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
          );
        }}
        SortItems={sortItems}
        SortLabels={sortLabels}
        className="w-full min-w-0 justify-center max-md:h-11 md:w-auto md:shrink-0"
      />
    </div>
  );
};

export default ListFiltersToolbar;
