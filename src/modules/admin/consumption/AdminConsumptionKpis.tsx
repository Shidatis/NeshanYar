"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import {
  EMPTY_VALUE,
  formatAsciiNumber,
  type AdminAiDesignListResponse,
  type AdminConsumptionSummary,
} from "./consumption.types";

const summaryNumber = (
  summary: Partial<AdminConsumptionSummary> | null | undefined,
  key: keyof AdminConsumptionSummary,
) => {
  const value = summary?.[key];
  return typeof value === "number" ? formatAsciiNumber(value) : EMPTY_VALUE;
};

const AdminConsumptionKpis = () => {
  const { data } = useListContainer();
  const summary = (data as AdminAiDesignListResponse | undefined)?.data
    ?.summary;

  const tokenChange = summary?.tokenChangePercent;
  const totalAccounts = summary?.totalAccounts;

  return (
    <div className="gap-16x grid grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل توکن‌های مصرف‌شده"
        value={summaryNumber(summary, "totalTokens")}
        description={
          typeof tokenChange === "number"
            ? `+${tokenChange}% نسبت به ماه قبل`
            : EMPTY_VALUE
        }
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="کاربران فعال AI"
        value={summaryNumber(summary, "activeAiUsers")}
        description={
          typeof totalAccounts === "number"
            ? `${formatAsciiNumber(totalAccounts)} حساب کاربری`
            : EMPTY_VALUE
        }
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="میانگین مصرف هر کاربر"
        value={summaryNumber(summary, "avgConsumption")}
        description="تومان"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="نزدیک به اتمام سهمیه"
        value={summaryNumber(summary, "nearQuotaCount")}
        description="کاربر بالای 80% مصرف"
        descriptionClassName="text-font-error"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default AdminConsumptionKpis;
