"use client";

import KpiCard from "@/components/KpiCard";
import { useState } from "react";
import { useListContainer } from "st/components/ListContainer";
import { formatNumber } from "st/utils/parser";
import type { ProformaListResponse } from "../proforma.types";

const PerformaInvoicesKpis = () => {
  const { data } = useListContainer();
  const latestSummary = (data as ProformaListResponse | undefined)?.data
    ?.summary;
  const [summary, setSummary] = useState(latestSummary);
  if (latestSummary && latestSummary !== summary) setSummary(latestSummary);

  return (
    <div className="gap-16x px-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="مجموع پیش‌فاکتورها"
        description="همه پیش‌فاکتورهای ثبت شده"
        value={summary?.totalCount}
        variant="outlined"
        color="white"
      />
      <KpiCard
        title="منتظر پاسخ"
        description={
          summary
            ? `${formatNumber(summary.awaitingResponseCount)} پیش‌فاکتور در انتظار پاسخ وجود دارد`
            : undefined
        }
        value={summary?.awaitingResponseCount}
        variant="outlined"
        color="white"
      />
      <KpiCard
        title="پیش‌نویس  ها"
        description="در صورت عدم نیاز به پیش‌نویس‌ها، آن‌ها را حذف کنید."
        variant="outlined"
        color="white"
      />
      <KpiCard
        title="منقضی شده‌ها"
        description="پیش‌فاکتورهایی که تاریخ آن‌ها گذشته است."
        value={summary?.expiredCount}
        variant="outlined"
        color="white"
      />
    </div>
  );
};

export default PerformaInvoicesKpis;
