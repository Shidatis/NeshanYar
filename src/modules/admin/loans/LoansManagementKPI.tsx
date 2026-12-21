"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";

const LoanManagementKPI = () => {
  const { data } = useListContainer();
  const summary = data?.data?.summary;

  return (
    <div className="gap-16x px-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل درخواست‌ها"
        description="تمام پرونده‌های ثبت شده"
        descriptionClassName="text-font-neutral"
        value={summary?.totalCount}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="نیازمند بررسی"
        description="در انتظار اقدام کارشناس"
        descriptionClassName="text-font-neutral"
        value={summary?.needsReviewCount}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تایید شده(در انتظار اعطا)"
        descriptionClassName="text-font-neutral"
        description="تایید درخواست، نه پرداخت"
        value={summary?.approvedPendingCount}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="مبلغ درخواست‌های تایید شده و اعطایی"
        description="تومان"
        value={summary?.approvedAndDisbursedAmountToman}
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default LoanManagementKPI;
