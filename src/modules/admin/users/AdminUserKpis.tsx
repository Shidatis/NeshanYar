import KpiCard from "@/components/KpiCard";
import React from "react";

const AdminUserKpis = () => {
  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل کاربران"
        value="3000"
        description="همه کاربران تابلویار"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="اشتراک فعال"
        value="3000"
        description="سررسید امروز"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="سررسید امروز"
        value="3000"
        description="کاربرانی که اشتراک آن‌ها امروز به پایان می‌رسد."
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="اشتراک‌های منقضی‌شده"
        value="3000"
        description="نیازمند پیگیری تمدید"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default AdminUserKpis;
