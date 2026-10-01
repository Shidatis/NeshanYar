"use client";

import React from "react";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import Tag from "st/components/Tag";

const TABS = [
  { id: "all", label: "همه" },
  { id: "new", label: "جدید" },
  { id: "most_projects", label: "بیشترین پروژه" },
] as const;

const SORT_CYCLE: SortOption[] = ["newest", "oldest"];

const CustomerFilters = () => {
  const { filters, setFilters } = useListContainer();

  const activeTab = filters.tab ?? "all";
  const sortBy = filters.sortBy ?? "created_at";
  const sortDir = filters.sortDir ?? "desc";

  const sortOption = (field: string): SortOption =>
    sortBy === field && sortDir === "asc" ? "oldest" : "newest";

  const applySort = (field: "created_at" | "last_interaction", next: SortOption) => {
    setFilters(
      {
        sortBy: field,
        sortDir: next === "oldest" ? "asc" : "desc",
      },
      "add",
    );
  };

  return (
    <div className="gap-32x flex flex-col justify-between lg:flex-row">
      <div className="gap-16x flex flex-col xl:flex-row">
        <SearchBar
          placeholder="جستجو براساس مشتری، پروژه یا مسئول پرونده ..."
          className="xl:min-w-[250px] 2xl:min-w-[420px]"
          search={typeof filters.search === "string" ? filters.search : undefined}
          onSearchChange={(search) => setFilters({ search }, "add")}
          clear
        />
        <div className="gap-8x flex flex-col sm:flex-row">
          <SortToggle
            title="تاریخ ثبت‌نام"
            sort={sortOption("created_at")}
            SortItems={sortBy === "created_at" ? SORT_CYCLE : ["newest"]}
            isActive={sortBy === "created_at" && sortDir === "asc"}
            onChange={(next) => applySort("created_at", next)}
          />
          <SortToggle
            title="آخرین تعامل"
            sort={sortOption("last_interaction")}
            SortItems={
              sortBy === "last_interaction" ? SORT_CYCLE : ["newest"]
            }
            isActive={sortBy === "last_interaction"}
            onChange={(next) => applySort("last_interaction", next)}
          />
        </div>
      </div>
      <div className="gap-12x sm:flex">
        {TABS.map((it) => (
          <Tag
            key={it.id}
            selected={activeTab === it.id}
            onChange={() =>
              setFilters({ tab: it.id === "all" ? undefined : it.id }, "add")
            }
          >
            {it.label}
          </Tag>
        ))}
      </div>
    </div>
  );
};

export default CustomerFilters;
