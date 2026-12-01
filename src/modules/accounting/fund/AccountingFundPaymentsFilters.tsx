"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import dynamic from "next/dynamic";
import { useListContainer } from "st/components/ListContainer";
import { FUND_ACCOUNT_TYPE_OPTIONS } from "./fund.types";

const CustomDatePicker = dynamic(
  () => import("st/components/Form/DatePicker/CustomDatePicker"),
  { ssr: false },
);

const ACCOUNT_TYPE_FILTER = createListFilter(
  "accountType",
  "نوع حساب: همه انواع",
  [...FUND_ACCOUNT_TYPE_OPTIONS],
);

export default function AccountingFundPaymentsFilters() {
  const { filters, setFilters } = useListContainer();

  const fromDate =
    typeof filters.fromDate === "string" ? filters.fromDate : undefined;
  const toDate =
    typeof filters.toDate === "string" ? filters.toDate : undefined;

  return (
    <div className="gap-8x grid min-w-0">
      <div className="gap-8x grid grid-cols-1 sm:grid-cols-2">
        <CustomDatePicker
          label="از تاریخ"
          value={fromDate}
          onChange={(value) =>
            setFilters({ fromDate: value || undefined }, "add")
          }
          hasClear
          portal
        />
        <CustomDatePicker
          label="تا تاریخ"
          value={toDate}
          onChange={(value) =>
            setFilters({ toDate: value || undefined }, "add")
          }
          hasClear
          portal
        />
      </div>
      <ListFiltersToolbar
        searchPlaceholder="جستجو براساس نام حساب"
        filters={[ACCOUNT_TYPE_FILTER]}
        sortFilterKey="sortDir"
      />
    </div>
  );
}
