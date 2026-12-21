"use client";

import type { Key } from "react-aria-components";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { SearchBar, SortToggle } from "st/components/Table";
import type { ListSort } from "../workspace.types";

export const ALL_FILTER_ID = "all";

const SORT_LABELS = { newest: "جدیدترین", oldest: "قدیمی‌ترین" } as const;

type ListToolbarProps = {
  search?: string;
  onSearchChange: (search?: string) => void;
  filterTitle: string;
  filterItems: ComboOption[];
  filterValue: Key;
  onFilterChange: (value: Key) => void;
  sort: ListSort;
  onSortChange: (sort: ListSort) => void;
};

/** Search + single filter + newest/oldest sort (client-side lists in workspace panels). */
const ListToolbar = ({
  search,
  onSearchChange,
  filterTitle,
  filterItems,
  filterValue,
  onFilterChange,
  sort,
  onSortChange,
}: ListToolbarProps) => (
  <div className="gap-8x flex flex-col md:flex-row md:items-center">
    <SearchBar
      placeholder="جستجو کنید..."
      search={search}
      onSearchChange={onSearchChange}
      clear
      className="md:min-w-[220px]"
    />
    <div className="md:w-[220px]">
      <FilterDropDown
        title={filterTitle}
        items={filterItems}
        value={filterValue}
        onChange={(item) => onFilterChange(item?.id ?? ALL_FILTER_ID)}
      />
    </div>
    <SortToggle
      sort={sort}
      SortItems={["newest", "oldest"]}
      SortLabels={SORT_LABELS}
      onChange={(next) => onSortChange(next === "oldest" ? "oldest" : "newest")}
      className="justify-center"
    />
  </div>
);

export default ListToolbar;
