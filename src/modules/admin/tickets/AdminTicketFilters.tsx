"use client";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { SearchBar, SortToggle } from "st/components/Table";
import Tag from "st/components/Tag";

const AdminTicketFilters = () => {
  return (
    <div className=" gap-16x flex flex-col justify-between lg:flex-row">
      <div className="gap-16x flex">
        <SearchBar
          placeholder="جستجو بر اساس شناسه تیکت، کاربر یا کلمه کلیدی ..."
          className="lg:min-w-[450px]"
        />
        <FilterDropDown items={[]} title="اولویت: همه‌موارد" />
      </div>
      <div className="gap-8x flex flex-wrap items-center">
        <div className="gap-8x flex flex-col sm:flex-row">
          <Tag>تیکت‌های باز</Tag>
          <Tag>پاسخ داده‌شده</Tag>
          <Tag>بسته</Tag>
          <Tag>درحال بررسی</Tag>
        </div>
        <SortToggle />
      </div>
    </div>
  );
};

export default AdminTicketFilters;
