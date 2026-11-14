"use client";
import { TICKET_PRIORITY_META } from "@/modules/dashboard/tickets/ticket.types";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import Tag from "st/components/Tag";

const AdminTicketFilters = () => {
  const { filters, setFilters } = useListContainer();
  return (
    <div className=" gap-16x flex flex-col justify-between lg:flex-row">
      <div className="gap-16x flex">
        <SearchBar
          search={filters["search"]}
          onSearchChange={(search) => setFilters({ search }, "add")}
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
        <SortToggle
          sort={filters["sort"]}
          onChange={(sort) =>
            setFilters({ sort: sort === "oldest" ? "oldest" : "newest" }, "add")
          }
        />
      </div>
    </div>
  );
};

export default AdminTicketFilters;
