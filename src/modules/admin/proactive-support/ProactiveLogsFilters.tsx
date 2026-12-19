"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import {
  PROACTIVE_LOG_SECTION_LABEL,
  PROACTIVE_LOG_SECTIONS,
} from "./proactiveSupport.types";

const STATUS_FILTER = createListFilter("status", "وضعیت: همه موارد", [
  { id: "all", label: "همه موارد" },
  { id: "success", label: "موفق" },
  { id: "fail", label: "ناموفق" },
]);

const SECTION_FILTER = createListFilter("section", "بخش: همه موارد", [
  { id: "all", label: "همه موارد" },
  ...PROACTIVE_LOG_SECTIONS.map((section) => ({
    id: section,
    label: PROACTIVE_LOG_SECTION_LABEL[section],
  })),
]);

const ProactiveLogsFilters = () => {
  return (
    <ListFiltersToolbar
      searchPlaceholder="جستجوی براساس کاربر، میزکار یا صفحه ..."
      filters={[STATUS_FILTER, SECTION_FILTER]}
      sortFilterKey="sort"
    />
  );
};

export default ProactiveLogsFilters;
