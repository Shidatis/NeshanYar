"use client";

import KpiCard from "@/components/KpiCard";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import type { AccountingProductsSummary } from "./products.types";

type SummaryResponse =
  | AccountingProductsSummary
  | { data: AccountingProductsSummary };

const isSummary = (
  value: SummaryResponse,
): value is AccountingProductsSummary => "total" in value;

const KPIS = [
  {
    key: "total" as const,
    title: "کل محصولات",
    description: "مجموع کالاها و خدمات",
  },
  {
    key: "goods" as const,
    title: "کل کالاها",
    description: "مجموع کالاهای ثبت‌شده",
  },
  {
    key: "services" as const,
    title: "کل خدمات ثبت‌شده",
    description: "مجموع خدمات ثبت‌شده",
  },
  {
    key: "inactive" as const,
    title: "کل غیرفعال‌ها",
    description: "اقلام غیرفعال",
  },
];

export default function AccountingProductsKpis() {
  const { data } = useApiQuery<SummaryResponse>({
    url: GetApi.accountingProductsSummary.url,
    queryKey: GetApi.accountingProductsSummary.key,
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
