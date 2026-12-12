"use client";

import { IconDownload } from "icons";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import { useToast } from "st/hooks/useToast";
import { toJalali } from "st/utils/utils";
import AccountingFundBalanceDiscrepancyFilters from "./AccountingFundBalanceDiscrepancyFilters";
import AccountingFundBalanceDiscrepancyTable from "./AccountingFundBalanceDiscrepancyTable";
import type { AccountingBalanceDiscrepancyList } from "./balanceDiscrepancy.types";

const formatCheckedAt = (value?: string | null) => {
  if (!value) return null;
  const parts = toJalali(value, true, true);
  return typeof parts === "string" ? parts : `${parts.date}، ${parts.time}`;
};

export default function AccountingFundBalanceDiscrepancy() {
  const { showToast } = useToast();
  const { data, refetch, isLoading } = useListContainer();

  const checkedAt = formatCheckedAt(
    (data as AccountingBalanceDiscrepancyList | undefined)?.checkedAt,
  );

  const handleRecheck = () => {
    refetch();
    showToast({
      type: "success",
      content: "بررسی مجدد انجام شد",
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const recheckButton = (
    <Button
      className="w-full sm:w-auto"
      color="ghost"
      isPending={isLoading}
      onPress={handleRecheck}
    >
      بررسی مجدد
    </Button>
  );

  return (
    <div className="gap-16x grid min-w-0">
      <div className="sm:hidden">{recheckButton}</div>
      <div className="gap-8x flex w-full min-w-0 flex-col sm:flex-row sm:items-start sm:justify-between">
        <div className="gap-8x grid min-w-0 flex-1">
          <AccountingFundBalanceDiscrepancyFilters />
          {checkedAt ? (
            <p className="body-base text-font-neutral">
              زمان آخرین بررسی:{" "}
              <span className="text-font-brand">{checkedAt}</span>
            </p>
          ) : null}
        </div>
        <div className="gap-8x hidden shrink-0 sm:flex">
          {recheckButton}
          <Button
            color="primary"
            iconLeft={<IconDownload />}
            onPress={handlePrint}
          >
            چاپ گزارش
          </Button>
        </div>
      </div>
      <AccountingFundBalanceDiscrepancyTable />
    </div>
  );
}
