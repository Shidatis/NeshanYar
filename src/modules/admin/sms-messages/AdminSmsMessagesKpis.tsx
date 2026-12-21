"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import type { AdminSmsMessagesListResponse } from "./smsMessages.types";

const EMPTY_SUMMARY = {
  totalCount: 0,
  pendingCount: 0,
  approvedCount: 0,
  rejectedCount: 0,
};

const AdminSmsMessagesKpis = () => {
  const { data } = useListContainer();
  const summary =
    (data as AdminSmsMessagesListResponse | undefined)?.data?.summary ??
    EMPTY_SUMMARY;

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="مجموع پیام‌ها"
        value={summary.totalCount}
        description="همه درخواست‌های ثبت شده"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="در انتظار بررسی"
        value={summary.pendingCount}
        description="نیازمند تصمیم شما"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تایید شده"
        value={summary.approvedCount}
        description="دارای مجوز ارسال"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="رد شده"
        value={summary.rejectedCount}
        description="نیازمند اصلاح تابلوساز"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default AdminSmsMessagesKpis;
