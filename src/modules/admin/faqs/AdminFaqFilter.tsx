"use client";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";

const AdminFaqFilter = () => {
  const { filters, setFilters } = useListContainer();

  return (
    <div className="gap-16x flex flex-col justify-between lg:flex-row ">
      <div className="gap-16x flex flex-1 flex-col sm:flex-row">
        <SearchBar
          placeholder="جستجو براساس کلمه کلیدی ..."
          className="max-w-[550px] min-w-[300px]"
          search={filters["search"]}
          onSearchChange={(search) => setFilters({ search }, "add")}
        />
        <FilterDropDown
          title="دسته‌بندی: همه موارد"
          //   items={BlogStatusCombo}
          className="sm:w-[170px] "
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
