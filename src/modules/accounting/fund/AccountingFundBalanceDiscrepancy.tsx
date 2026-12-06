"use client";

import { IconDownload } from "icons";
import { useMemo, useState } from "react";
import Button from "st/components/Button";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { useToast } from "st/hooks/useToast";
import AccountingFundBalanceDiscrepancyFilters from "./AccountingFundBalanceDiscrepancyFilters";
import AccountingFundBalanceDiscrepancyTable from "./AccountingFundBalanceDiscrepancyTable";
import {
  MOCK_BALANCE_DISCREPANCIES,
  type AccountingBalanceDiscrepancy,
} from "./balanceDiscrepancy.types";

const sortByCreatedAt = (
  rows: AccountingBalanceDiscrepancy[],
  sort: SortOption,
) => {
  const factor = sort === "oldest" ? 1 : -1;
  return [...rows].sort(
    (a, b) =>
      factor *
      (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
  );
};

export default function AccountingFundBalanceDiscrepancy() {
  const { showToast } = useToast();
  const [search, setSearch] = useState<string | undefined>();
  const [sort, setSort] = useState<SortOption>("newest");
  const [rows, setRows] = useState(MOCK_BALANCE_DISCREPANCIES);

  const query = search?.trim() ?? "";
  const hasFilter = query.length > 0;

  const filteredRows = useMemo(() => {
    const matched = query
      ? rows.filter((row) => row.name.includes(query))
      : rows;
    return sortByCreatedAt(matched, sort);
  }, [query, rows, sort]);

  const handleRecheck = () => {
    setRows([...MOCK_BALANCE_DISCREPANCIES]);
    showToast({
      type: "success",
      content: "بررسی مجدد انجام شد (دادهٔ موقت).",
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const recheckButton = (
    <Button
      className="w-full sm:w-auto"
      color="ghost"
      variant="outlined"
      onPress={handleRecheck}
    >
      بررسی مجدد
    </Button>
  );

  return (
    <div className="gap-16x grid min-w-0">
      <div className="sm:hidden">{recheckButton}</div>
      <div className="gap-8x flex w-full min-w-0 flex-col sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <AccountingFundBalanceDiscrepancyFilters
            search={search}
            onSearchChange={setSearch}
            sort={sort}
            onSortChange={setSort}
          />
        </div>
        <div className="gap-8x hidden shrink-0 sm:flex">
          <Button
            color="primary"
            iconLeft={<IconDownload />}
            onPress={handlePrint}
          >
            چاپ گزارش
          </Button>
          {recheckButton}
        </div>
      </div>
      <AccountingFundBalanceDiscrepancyTable
        rows={filteredRows}
        hasFilter={hasFilter}
      />
    </div>
  );
}
