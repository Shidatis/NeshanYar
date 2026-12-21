"use client";

import KpiCard from "@/components/KpiCard";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import type { AccountingPartiesSummary } from "./parties.types";

type SummaryResponse =
  | AccountingPartiesSummary
  | { data: AccountingPartiesSummary };

const isSummary = (value: SummaryResponse): value is AccountingPartiesSummary =>
  "total" in value;

const KPIS = [
  {
    key: "total" as const,
    title: "همه اشخاص",
    description: "مجموع اشخاص پلتفرم",
  },
  {
    key: "customers" as const,
    title: "مشتریان",
    description: "مجموع مشتریان ثبت شده",
  },
  {
    key: "suppliers" as const,
    title: "تامین‌کنندگان",
    description: "مجموع تامین‌کنندگان ثبت شده",
  },
  {
    key: "personnel" as const,
    title: "پرسنل",
    description: "مجموع پرسنل ثبت شده",
  },
];

export default function AccountingPartiesKpis() {
  const { data } = useApiQuery<SummaryResponse>({
    url: GetApi.accountingPartiesSummary.url,
    queryKey: GetApi.accountingPartiesSummary.key,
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
