"use client";

import KpiCard from "@/components/KpiCard";
import { useSmsSummary } from "./useSmsPanel";

const tomanUnit = (value?: number | null) =>
  value == null ? undefined : "تومان";

const SmsPanelStats = () => {
  const summary = useSmsSummary();

  return (
    <div className="gap-16x grid grid-cols-1 md:grid-cols-3">
      <KpiCard
        title="اعتبار قابل استفاده"
        value={summary?.creditToman}
        valueText={tomanUnit(summary?.creditToman)}
        description="افزایش اعتبار"
        // descriptionClassName="body-base font-bold"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="ارسال این ماه"
        value={summary?.sentThisMonth}
        description="پیامک ارسال شده"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="هزینه این ماه"
        value={summary?.costThisMonthToman}
        description="تومان از اعتبار شما این ماه استفاده شده است"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default SmsPanelStats;
