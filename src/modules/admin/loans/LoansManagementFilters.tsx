"use client";

import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import Tag from "st/components/Tag";

const TABS = [
  { id: "all", label: "همه" },
  { id: "new", label: "جدید" },
  { id: "most_loans", label: "بیشترین تسهیلات" },
] as const;

const STATUS_OPTIONS = [
  { id: "all", label: "همه وضعیت‌ها" },
  { id: "accepted", label: "تایید شده" },
  { id: "rejected", label: "رد شده" },
];

const SORT_CYCLE: SortOption[] = ["newest", "oldest"];

const LoanManagementFilters = () => {
  const { filters, setFilters } = useListContainer();

  const activeTab = filters.tab ?? "all";
  const sortBy = filters.sortBy ?? "created_at";
  const sortDir = filters.sortDir ?? "desc";
  const status = typeof filters.status === "string" ? filters.status : null;

  const sortOption = (field: string): SortOption =>
    sortBy === field && sortDir === "asc" ? "oldest" : "newest";

  const applySort = (
    field: "created_at" | "highest_amount",
    next: SortOption,
  ) => {
    setFilters(
      {
        sortBy: field,
        sortDir: next === "oldest" ? "asc" : "desc",
      },
      "add",
    );
  };

  const statusDropdown = (
    <FilterDropDown
      title="وضعیت:همه وضعیت‌ها"
      items={STATUS_OPTIONS}
      value={status}
      onChange={(option) =>
        setFilters(
          {
            status:
              option?.id == null || option.id === "all"
                ? undefined
                : String(option.id),
          },
          "add",
        )
      }
      className="w-full min-w-[10rem] shrink-0 sm:w-auto sm:max-w-[13rem]"
    />
  );

  const sortToggles = (
    <>
      <SortToggle
        title="جدیدترین"
        sort={sortOption("created_at")}
        SortItems={sortBy === "created_at" ? SORT_CYCLE : ["newest"]}
        isActive={sortBy === "created_at" && sortDir === "asc"}
        onChange={(next) => applySort("created_at", next)}
      />
      {/* <SortToggle
        title="بیشترین مبلغ"
        sort={sortOption("highest_amount")}
        SortItems={sortBy === "highest_amount" ? SORT_CYCLE : ["newest"]}
        isActive={sortBy === "highest_amount"}
        onChange={(next) => applySort("highest_amount", next)}
      /> */}
    </>
  );

  return (
    <div className="gap-16x px-16x flex w-full flex-col">
      <SearchBar
        placeholder="جستجو براساس مشتری،مبلغ تسهیلات ..."
        className="w-full md:hidden"
        search={filters["search"]}
        onSearchChange={(search) => setFilters({ search }, "add")}
        clear
      />

      {/* موبایل: سه Tag */}
      <div className="gap-12x flex w-full flex-wrap md:hidden">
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

      {/* md+: وضعیت + دو سورت کنار هم؛ از xl وضعیت کنار سرچ */}
      <div className="md:gap-16x hidden w-full md:flex md:flex-col xl:flex-row xl:items-center xl:justify-between">
        <div className="gap-8x flex min-w-0 flex-1 flex-col xl:flex-row xl:items-center">
          <SearchBar
            placeholder="جستجو براساس مشتری،مبلغ تسهیلات ..."
            className="w-full max-w-113"
            search={filters["search"]}
            onSearchChange={(search) => setFilters({ search }, "add")}
            clear
          />
          <div className="hidden xl:block">{statusDropdown}</div>
        </div>
        <div className="gap-8x flex flex-row flex-wrap items-center">
          <div className="xl:hidden">{statusDropdown}</div>
          {sortToggles}
        </div>
      </div>
    </div>
  );
};

export default LoanManagementFilters;
