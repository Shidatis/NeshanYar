"use client";

import { IconDownload } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { useToast } from "st/hooks/useToast";
import { api } from "st/lib/api";
import { saveBlob } from "st/hooks/useDownloadFile";
import { getTodayYmd, toJalali } from "st/utils/utils";
import AccountingFundBalanceDiscrepancyFilters from "./AccountingFundBalanceDiscrepancyFilters";
import AccountingFundBalanceDiscrepancyTable from "./AccountingFundBalanceDiscrepancyTable";
import type { AccountingBalanceDiscrepancyList } from "./balanceDiscrepancy.types";

const EXPORT_FILTER_KEYS = ["search", "type", "mismatchedOnly"] as const;

const formatCheckedAt = (value?: string | null) => {
  if (!value) return null;
  const parts = toJalali(value, true, true);
  return typeof parts === "string" ? parts : `${parts.date}، ${parts.time}`;
};

const exportParamsFromFilters = (filters: Record<string, unknown>) => {
  const params: Record<string, string> = {};
  for (const key of EXPORT_FILTER_KEYS) {
    const value = filters[key];
    if (typeof value === "string" && value.trim()) {
      params[key] = value;
    }
  }
  return params;
};

export default function AccountingFundBalanceDiscrepancy() {
  const { showToast } = useToast();
  const { data, filters, refetch, isLoading } = useListContainer();
  const [isExporting, setIsExporting] = useState(false);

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

  const handleExport = async () => {
    if (isExporting) return;
    try {
      setIsExporting(true);
      const blob = await api<Blob>(
        GetApi.accountingFundBalanceDiscrepanciesExport.url,
        {
          method: "GET",
          responseType: "blob",
          params: exportParamsFromFilters(filters),
        },
      );
      const extension = blob.type.includes("csv") ? "csv" : "xlsx";
      saveBlob(blob, `مغایرت-مانده-${getTodayYmd()}.${extension}`);
    } catch (err: unknown) {
      showToast({
        type: "error",
        content:
          err instanceof Error ? err.message : "خطا در دریافت فایل گزارش",
        hasClose: true,
        hasCopy: false,
        duration: 3000,
      });
    } finally {
      setIsExporting(false);
    }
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
            isPending={isExporting}
            onPress={handleExport}
          >
            دانلود گزارش
          </Button>
        </div>
      </div>
      <AccountingFundBalanceDiscrepancyTable />
    </div>
  );
}
