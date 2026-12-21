"use client";

import KpiCard from "@/components/KpiCard";

/** آمار پنل پیامکی ادمین — فعلاً بدون API و خالی */
const AdminSmsPanelStats = () => (
  <div className="gap-16x grid grid-cols-1 md:grid-cols-3">
    <KpiCard
      title="اعتبار قابل استفاده"
      description="افزایش اعتبار"
      color="white"
      variant="outlined"
      descriptionClassName="text-font-neutral"
    />
    <KpiCard
      title="ارسال این ماه"
      description="پیامک ارسال شده"
      color="white"
      variant="outlined"
      descriptionClassName="text-font-neutral"
    />
    <KpiCard
      title="هزینه این ماه"
      description="تومان از اعتبار این ماه استفاده شده است"
      color="white"
      variant="outlined"
      descriptionClassName="text-font-neutral"
    />
  </div>
);

export default AdminSmsPanelStats;
