"use client";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { SearchBar, SortToggle } from "st/components/Table";

const AdminBlogFilter = () => {
  return (
    <div className="justift-between gap-16x flex flex-col justify-between lg:flex-row ">
      <SearchBar
        placeholder="جستجو در عنوان مقالات ..."
        className=" max-w-[550px]"
      />
      <div className=" gap-8x flex flex-col  sm:flex-row">
        <FilterDropDown title="وضعیت‌ها: همه موارد" />
        <FilterDropDown title="دسته‌بندی‌ها: همه موارد" />
        <SortToggle />
      </div>
    </div>
  );
};

export default AdminBlogFilter;
