"use client";

import { useState } from "react";
import { SearchBar } from "st/components/Table";
import Tag from "st/components/Tag";

const TABS = [
  { id: "all", label: "همه" },
  { id: "new", label: "جدید" },
  { id: "needs_follow_up", label: "نیازمند پیگیری" },
  { id: "waiting", label: "منتظر پاسخ" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const OpportunityFilters = () => {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("all");

  return (
    <div className="gap-16x flex w-full flex-col items-stretch lg:flex-row lg:items-center lg:justify-between">
      <SearchBar
        placeholder="جستجو براساس مشتری، پروژه یا مسئول پرونده ..."
        className="w-full lg:max-w-xl"
        search={search}
        onSearchChange={setSearch}
        clear
      />
      <div className="gap-12x flex flex-wrap">
        {TABS.map((tab) => (
          <Tag
            key={tab.id}
            selected={activeTab === tab.id}
            onChange={() => setActiveTab(tab.id)}
            className="min-w-24 justify-center"
          >
            {tab.label}
          </Tag>
        ))}
      </div>
    </div>
  );
};

export default OpportunityFilters;
