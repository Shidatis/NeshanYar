"use client";
import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";

const AdminUserKpis = () => {
  const { data } = useListContainer();
  const summary = data?.data?.summary;
  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل کاربران"
        value={summary?.totalUsers}
        description="همه کاربران تابلویار"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
      <KpiCard
        title="اشتراک فعال"
        value={summary?.activeSubscriptions}
        description="کاربران دارای اشتراک فعال"
        color="white"
        descriptionClassName="text-font-neutral"
        variant="outlined"
      />
      <KpiCard
        title="سررسید امروز"
        value={summary?.endingToday}
        description="کاربرانی که اشتراک آن‌ها امروز به پایان می‌رسد."
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="اشتراک‌های منقضی‌شده"
        value={summary?.expiredSubscriptions}
        description="نیازمند پیگیری تمدید"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default AdminUserKpis;
