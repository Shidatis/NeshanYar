"use client";

import { SearchBar } from "st/components/Table";
import Tag from "st/components/Tag";
import { e2p } from "st/utils/parser";
import {
  SALES_OP_FILTER_COUNT_KEY,
  type SalesOpFilterCounts,
  type SalesOpFilterParam,
} from "./opportunity.types";

const TABS: { id: SalesOpFilterParam; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "new", label: "جدید" },
  { id: "needs_follow_up", label: "نیازمند پیگیری" },
  { id: "follow_up_related", label: "منتظر پاسخ" },
];

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  activeFilter: SalesOpFilterParam;
  onFilterChange: (filter: SalesOpFilterParam) => void;
  counts?: SalesOpFilterCounts;
};

const OpportunityFilters = ({
  search,
  onSearchChange,
  activeFilter,
  onFilterChange,
  counts,
}: Props) => {
  return (
    <div className="gap-16x flex w-full flex-col items-stretch lg:flex-row lg:items-center lg:justify-between">
      <SearchBar
        placeholder="جستجو براساس مشتری، پروژه یا مسئول پرونده ..."
        className="w-full lg:max-w-xl"
        search={search}
        onSearchChange={onSearchChange}
        clear
      />
      <div className="gap-12x flex flex-wrap">
        {TABS.map((tab) => {
          const count = counts?.[SALES_OP_FILTER_COUNT_KEY[tab.id]];
          const label =
            count != null ? `${tab.label} (${e2p(String(count))})` : tab.label;
          return (
            <Tag
              key={tab.id}
              selected={activeFilter === tab.id}
              onChange={() => onFilterChange(tab.id)}
              className="min-w-24 justify-center"
            >
              {label}
            </Tag>
          );
        })}
      </div>
    </div>
  );
};

export default OpportunityFilters;