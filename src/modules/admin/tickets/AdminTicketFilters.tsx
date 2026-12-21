"use client";
import {
  TICKET_PRIORITY_META,
  TICKET_STATUS_META,
} from "@/modules/dashboard/tickets/ticket.types";
import { useMemo } from "react";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import Tag from "st/components/Tag";

const AdminTicketFilters = () => {
  const { filters, setFilters } = useListContainer();

  const PRIORITY_ITEMS = useMemo(
    () =>
      Object.keys(TICKET_PRIORITY_META).map((it) => ({
        id: it,
        label: TICKET_PRIORITY_META[it]?.label,
      })),
    [],
  );

  return (
    <div className="gap-16x flex w-full min-w-0 flex-col flex-wrap justify-between 2xl:flex-row 2xl:items-center">
      <div className="gap-16x flex w-full min-w-0 flex-1 flex-col sm:flex-row sm:items-center">
        <div className="w-full min-w-[14rem] flex-1">
          <SearchBar
            search={filters["search"]}
            onSearchChange={(search) => setFilters({ search }, "add")}
            placeholder="جستجو بر اساس شناسه تیکت، کاربر یا کلمه کلیدی ..."
            className="w-full"
          />
        </div>
        <FilterDropDown
          items={PRIORITY_ITEMS}
          title="اولویت: همه‌موارد"
          className="w-full shrink-0 sm:w-[13rem]"
          onChange={(v) => setFilters({ priority: v?.id }, "add")}
        />
      </div>
      <div className="gap-8x flex flex-col flex-wrap sm:flex-row sm:items-center">
        {Object.keys(TICKET_STATUS_META).map((it) => (
          <Tag
            key={it}
            selected={filters["status"] === it}
            onChange={(selected) =>
              setFilters({ status: selected ? it : null }, "add")
            }
            className="w-full sm:w-auto"
          >
            {TICKET_STATUS_META[it]?.label}
          </Tag>
        ))}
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
