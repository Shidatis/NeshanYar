"use client";

import KpiCard from "@/components/KpiCard";
import { useAdminSmsSummary } from "./useAdminSmsPanel";

const AdminSmsPanelStats = () => {
  const summary = useAdminSmsSummary();

  return (
    <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
      <KpiCard
        title="ارسال این ماه"
        value={summary?.sentThisMonth}
        description="پیامک ارسال شده"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
      <KpiCard
        title="هزینه این ماه"
        value={summary?.costThisMonthToman}
        description="تومان از اعتبار این ماه استفاده شده است"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
    </div>
  );
};

export default AdminSmsPanelStats;
