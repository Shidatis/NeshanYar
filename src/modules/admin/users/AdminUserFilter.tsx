"use client";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { SearchBar, SortToggle } from "st/components/Table";

const AdminUserFilter = () => {
  return (
    <div className="gap-16x flex flex-col justify-between sm:flex-row">
      <div className="gap-16x flex">
        <SearchBar placeholder="جستجو براساس نام، شماره تماس ..." />
        <FilterDropDown items={[]} title="وضعیت‌ها: همه‌موارد" />
        <FilterDropDown items={[]} title="مدت اشتراک: همه‌موارد" />
        <FilterDropDown items={[]} title="نوع اشتراک: همه‌موارد" />
      </div>
      <SortToggle />
    </div>
  );
};

export default AdminUserFilter;
