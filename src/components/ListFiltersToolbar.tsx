"use client";

import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListFilters } from "st/components/ListContainer";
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
  items: [...options],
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
  isDisabled?: boolean;
  onSortChange?: (sort: SortOption) => void;
};

/**
 * Search + dropdown filters + sort bound to `ListContainer` or `InfiniteListContainer`.
 *
 * The toolbar measures its own width, so a variable filter count does not
 * depend on the viewport (the sidebar already consumed part of it):
 * - Below 40rem, every control is a full-width row
 * - From 40rem, search and dropdowns share one wrapping row. Each is at least
 *   14rem so an extra filter wraps instead of crushing search. A dropdown
 *   stops at 20rem; search takes the remaining space
 * - Sort stays on the opposite side, aligned to the first row
 */
const ListFiltersToolbar = ({
  searchPlaceholder,
  filters: filterConfigs,
  sortFilterKey = "sortDir",
  sortItems = ["newest", "oldest"],
  sortLabels = DEFAULT_SORT_LABELS,
  sort: sortProp,
  onSortChange,
  isDisabled = false,
}: Props) => {
  const { filters, setFilters } = useListFilters();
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
    <div className="@container w-full min-w-0">
      <div className="gap-8x @min-[40rem]:gap-16x flex w-full min-w-0 flex-col @min-[40rem]:flex-row @min-[40rem]:items-start @min-[40rem]:justify-between">
        <div className="gap-8x @min-[40rem]:gap-16x flex min-w-0 flex-1 flex-col @min-[40rem]:flex-row @min-[40rem]:flex-wrap">
          <div className="w-full min-w-0 @min-[40rem]:max-w-[24rem] @min-[40rem]:min-w-[14rem] @min-[40rem]:flex-[1_1_18rem]">
            <SearchBar
              search={
                typeof filters.search === "string" ? filters.search : undefined
              }
              onSearchChange={(search) => setFilters({ search }, "add")}
              placeholder={searchPlaceholder}
              className="w-full min-w-0 flex-none"
              clear
              isDisabled={isDisabled}
            />
          </div>
          {filterConfigs.map(({ key, title, items }) => {
            const value = filters[key];
            return (
              <div
                key={key}
                className="w-full min-w-0 @min-[40rem]:max-w-[13rem] @min-[40rem]:min-w-[10rem] @min-[40rem]:flex-[1_0_10rem]"
              >
                <FilterDropDown
                  title={title}
                  items={items}
                  value={typeof value === "string" ? value : null}
                  onChange={(option) =>
                    setFilters(
                      {
                        [key]:
                          option?.id == null ||
                          option.id === ALL_FILTER_OPTION_ID
                            ? undefined
                            : String(option.id),
                      },
                      "add",
                    )
                  }
                  className="w-full min-w-0 @min-[40rem]:max-w-[20rem] [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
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
          className="h-11 w-full shrink-0 justify-center @min-[40rem]:h-auto @min-[40rem]:w-auto"
        />
      </div>
    </div>
  );
};

export default ListFiltersToolbar;
