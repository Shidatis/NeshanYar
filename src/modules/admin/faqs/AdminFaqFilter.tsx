"use client";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import { ADMIN_FAQ_CATEGORIES } from "./faq.meta";

const AdminFaqFilter = () => {
  const { filters, setFilters } = useListContainer();

  return (
    <div className="gap-16x flex flex-col justify-between lg:flex-row ">
      <div className="gap-16x flex flex-1 flex-col sm:flex-row">
        <SearchBar
          placeholder="جستجو براساس کلمه کلیدی ..."
          className="w-full max-w-[550px] min-w-0"
          search={filters["search"]}
          onSearchChange={(search) => setFilters({ search }, "add")}
        />
        <FilterDropDown
          title="دسته‌بندی: همه موارد"
          items={ADMIN_FAQ_CATEGORIES}
          value={filters["category"] ?? null}
          className="w-full sm:w-[170px] sm:shrink-0"
          onChange={(v) => setFilters({ category: v?.id }, "add")}
        />
      </div>
      <SortToggle
        sort={filters["sort"]}
        onChange={(sort) => setFilters({ sort }, "add")}
      />
    </div>
  );
};

export default AdminFaqFilter;
