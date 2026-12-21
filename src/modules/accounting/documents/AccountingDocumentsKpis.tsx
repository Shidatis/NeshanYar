"use client";

import KpiCard from "@/components/KpiCard";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import type { AccountingDocumentsSummary } from "./documents.types";

type SummaryResponse =
  | AccountingDocumentsSummary
  | { data: AccountingDocumentsSummary };

const isSummary = (
  value: SummaryResponse,
): value is AccountingDocumentsSummary => "documents" in value;

const KPIS = [
  {
    key: "documents" as const,
    title: "اسناد ثبت‌شده",
  },
  {
    key: "debitTotal" as const,
    title: "مجموع بدهکار (ریال)",
  },
  {
    key: "creditTotal" as const,
    title: "مجموع بستانکار (ریال)",
  },
  {
    key: "unpricedStockMovements" as const,
    title: "گردش انبار محصولات بدون قیمت",
  },
];

const formatKpiValue = (value?: string | number | null) => {
  if (value == null || value === "") return undefined;
  return formatNumber(value, "en");
};

export default function AccountingDocumentsKpis() {
  const { data } = useApiQuery<SummaryResponse>({
    url: GetApi.accountingDocumentsSummary.url,
    queryKey: GetApi.accountingDocumentsSummary.key,
  });

  const summary = data ? (isSummary(data) ? data : data.data) : undefined;

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {KPIS.map(({ key, title }) => (
        <KpiCard
          key={key}
          title={title}
          value={formatKpiValue(summary?.[key])}
          color="white"
          variant="outlined"
        />
      ))}
    </div>
  );
}
