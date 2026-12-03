"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";

type CustomerSummary = {
  totalCount: number;
  underReviewCount: number;
  approvedCount: number;
  rejectedCount: number;
  disbursedCount: number;
  totalRequestedAmountToman: number;
};

// const newCountHint = (percent?: number) => {
//   if (percent == null) return "درصد تغییر نسبت به ۳۰ روز قبل";
//   const amount = formatNumber(Math.abs(percent));
//   if (percent > 0) return `${amount}٪ افزایش نسبت به ۳۰ روز قبل`;
//   if (percent < 0) return `${amount}٪ کاهش نسبت به ۳۰ روز قبل`;
//   return "بدون تغییر نسبت به ۳۰ روز قبل";
// };
const LoansKPI = () => {
  const { data } = useListContainer();
  // const summary = data ? (isSummary(data) ? data : data.data) : undefined;
  const summary = data?.data?.summary ?? {};
  console.log(summary);
  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
      <KpiCard
        title="کل وام‌های فعال"
        description="همه مشتریان ثبت شده"
        descriptionClassName="text-font-neutral"
        value={summary?.totalCount}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="مبلع پرداخت شده"
        description="مشتریان دارای پروژه یا فرصت فروش"
        descriptionClassName="text-font-neutral"
        value={summary?.disbursedCount}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="مانده وام‌ها"
        descriptionClassName="text-font-neutral"
        description="در 7 روز اخیر بدون تعامل"
        value={summary?.underReviewCount}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="سررسید این هفته"
        // description={newCountHint(summary?.newCountChangePercent)}
        value={summary?.needsFollowUp}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="پرداخت‌های عقب افتاده"
        // description={newCountHint(summary?.newCountChangePercent)}
        value={summary?.needsFollowUp}
        className="sm:col-span-2 lg:col-span-1"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default LoansKPI;
