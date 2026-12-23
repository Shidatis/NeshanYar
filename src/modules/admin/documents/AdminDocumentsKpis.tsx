"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import type { AdminUserDocumentsListResponse } from "./documents.types";

const EMPTY_SUMMARY = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
};

const AdminDocumentsKpis = () => {
  const { data } = useListContainer();
  const summary =
    (data as AdminUserDocumentsListResponse | undefined)?.data?.summary ??
    EMPTY_SUMMARY;

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="همه مدارک"
        value={summary.total}
        description="مدارک ارسال شده"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="در انتظار بررسی"
        value={summary.pending}
        description="مدارک در انتظار بررسی"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="تایید شده"
        value={summary.approved}
        description="همه مدارک تایید شده"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="رد شده"
        value={summary.rejected}
        description="مدارک رد شده توسط ادمین"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default AdminDocumentsKpis;
