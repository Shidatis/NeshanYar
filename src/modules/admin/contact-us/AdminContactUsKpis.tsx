"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import type { AdminContactUsListResponse } from "./contactUs.types";

const AdminContactUsKpis = () => {
  const { data } = useListContainer();
  const payload = (data as AdminContactUsListResponse | undefined)?.data;
  const total = payload?.total ?? 0;
  const unreadCount = payload?.unreadCount ?? 0;
  const readCount = Math.max(0, total - unreadCount);

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      <KpiCard
        title="درخواست‌های ثبت‌شده"
        value={total}
        description="کل درخواست‌های ثبت‌شده"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تماس گرفته‌شده"
        value={readCount}
        description="درخواست‌هایی که پیگیری شده‌اند"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="نیازمند تماس"
        value={unreadCount}
        description="درخواست‌های بدون پیگیری"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default AdminContactUsKpis;
