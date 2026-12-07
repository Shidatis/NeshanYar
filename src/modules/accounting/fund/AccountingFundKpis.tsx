"use client";

import KpiCard from "@/components/KpiCard";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import type { AccountingFundSummary } from "./fund.types";

type SummaryResponse =
  | AccountingFundSummary
  | { data: AccountingFundSummary };

const isSummary = (value: SummaryResponse): value is AccountingFundSummary =>
  "accounts" in value;

const KPIS = [
  {
    key: "accounts" as const,
    title: "حساب‌ها",
    description: "مجموع حساب‌های ثبت شده",
  },
  {
    key: "receipts" as const,
    title: "دریافتی‌ها",
    description: "مجموع دریافتی‌های ثبت شده",
  },
  {
    key: "payments" as const,
    title: "پرداختی‌ها",
    description: "مجموع پرداختی‌های ثبت شده",
  },
  {
    key: "cheques" as const,
    title: "همه چک‌ها",
    description: "مجموع چک‌های ثبت شده",
  },
];

export default function AccountingFundKpis() {
  const { data } = useApiQuery<SummaryResponse>({
    url: GetApi.accountingFundSummary.url,
    queryKey: GetApi.accountingFundSummary.key,
  });

  const summary = data ? (isSummary(data) ? data : data.data) : undefined;

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {KPIS.map(({ key, title, description }) => (
        <KpiCard
          key={key}
          title={title}
          description={description}
          descriptionClassName="text-font-neutral"
          value={summary?.[key]}
          color="white"
          variant="outlined"
        />
      ))}
    </div>
  );
}
