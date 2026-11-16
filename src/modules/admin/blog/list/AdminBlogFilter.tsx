"use client";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import { BlogStatusCombo } from "../blog.meta";
import ComboboxData from "st/components/Form/ComboboxData";
import { GetApi } from "st/constants/api";

const AdminBlogFilter = () => {
  const { filters, setFilters } = useListContainer();
  return (
    <div className="justift-between gap-16x flex flex-col justify-between lg:flex-row ">
      <SearchBar
        placeholder="جستجو در عنوان مقالات ..."
        className=" max-w-[550px]"
        search={filters["search"]}
        onSearchChange={(search) => setFilters({ search }, "add")}
      />
      <div className=" gap-8x flex flex-col  sm:flex-row">
        <FilterDropDown
          title="وضعیت‌: همه موارد"
          items={BlogStatusCombo}
          className="min-w-[150px]"
          onChange={(v) => setFilters({ status: v?.id }, "add")}
        />
        <ComboboxData
          url={GetApi.adminBlogCategories.url}
          queryKey={GetApi.adminBlogCategories.key}
          fetchFirst
          datakey="data"
          label="title"
        >
          <FilterDropDown
            title="دسته‌بندی‌: همه موارد"
            onChange={(v) => setFilters({ categoryId: v?.id }, "add")}
            className="min-w-[160px]"
          />
        </ComboboxData>
        <SortToggle
          sort={filters["sort"]}
          onChange={(sort) => setFilters({ sort }, "add")}
        />
      </div>
    </div>
  );
};

export default AdminBlogFilter;
