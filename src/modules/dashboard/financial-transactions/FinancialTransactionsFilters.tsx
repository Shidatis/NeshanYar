"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useListContainer } from "st/components/ListContainer";
import {
  FINANCIAL_TRANSACTION_STATUS_LABELS,
  FINANCIAL_TRANSACTION_TYPE_LABELS,
} from "./financialTransactions.types";

const STATUS_FILTER = createListFilter(
  "status",
  "وضعیت: همه وضعیت‌ها",
  Object.entries(FINANCIAL_TRANSACTION_STATUS_LABELS).map(([id, label]) => ({
    id,
    label,
  })),
);

const TYPE_FILTER = createListFilter(
  "type",
  "نوع تراکنش: همه انواع",
  Object.entries(FINANCIAL_TRANSACTION_TYPE_LABELS).map(([id, label]) => ({
    id,
    label,
  })),
);

const FinancialTransactionsFilters = () => {
  const { filters, setFilters } = useListContainer();

  const from = typeof filters.from === "string" ? filters.from : undefined;
  const to = typeof filters.to === "string" ? filters.to : undefined;

  return (
    <div className="gap-8x grid min-w-0">
      <ListFiltersToolbar
        searchPlaceholder="جستجو بر اساس شماره پیگیری..."
        filters={[TYPE_FILTER, STATUS_FILTER]}
        sortFilterKey="sort"
      />
      <div className="gap-8x grid grid-cols-1 sm:grid-cols-2">
        <CustomDatePicker
          placeholder="از تاریخ"
          value={from}
          onChange={(value) => setFilters({ from: value || undefined }, "add")}
          hasClear
          portal
        />
        <CustomDatePicker
          placeholder="تا تاریخ"
          value={to}
          onChange={(value) => setFilters({ to: value || undefined }, "add")}
          hasClear
          portal
        />
      </div>
    </div>
  );
};

export default FinancialTransactionsFilters;
