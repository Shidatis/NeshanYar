"use client";

import ListFiltersToolbar from "@/components/ListFiltersToolbar";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useListContainer } from "st/components/ListContainer";

export default function AccountingFundPaymentsFilters() {
  const { filters, setFilters } = useListContainer();

  const from = typeof filters.from === "string" ? filters.from : undefined;
  const to = typeof filters.to === "string" ? filters.to : undefined;

  return (
    <div className="gap-8x grid min-w-0">
      <div className="gap-8x grid grid-cols-1 sm:grid-cols-2">
        <CustomDatePicker
          label="از تاریخ"
          value={from}
          onChange={(value) => setFilters({ from: value || undefined }, "add")}
          hasClear
          portal
        />
        <CustomDatePicker
          label="تا تاریخ"
          value={to}
          onChange={(value) => setFilters({ to: value || undefined }, "add")}
          hasClear
          portal
        />
      </div>
      <ListFiltersToolbar
        searchPlaceholder="جستجو براساس نام حساب"
        filters={[]}
        sortFilterKey="sortDir"
      />
    </div>
  );
}
