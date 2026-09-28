import KpiCard from "@/components/KpiCard";
import React from "react";

const CustomerKpis = () => {
  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="مشتریان فعال"
        description="مشتریان داری پروژه یا فرصت فروش"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="مجموع مشتریان"
        description="همه مشتریان ثبت شده"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="مشتریان جدید ( ۱ ماه گذشته )"
        description="- در صد افزایش نسبت به ماه گذشته"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="نیازمند پیگیری"
        description="نیازمند پیگیری"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default CustomerKpis;
