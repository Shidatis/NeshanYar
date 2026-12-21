"use client";

import KpiCard from "@/components/KpiCard";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import AccountingInvoiceCreditCard from "./AccountingInvoiceCreditCard";
import type { AccountingInvoicesSummary } from "./invoices.types";

type SummaryResponse =
  AccountingInvoicesSummary | { data: AccountingInvoicesSummary };

const isSummary = (
  value: SummaryResponse,
): value is AccountingInvoicesSummary => "total" in value;

const KPIS = [
  {
    key: "total" as const,
    title: "همه فاکتورها",
    description: "مجموع فاکتورهای فروش و خرید",
  },
  {
    key: "sales" as const,
    title: "فاکتور فروش",
    description: "مجموع همه فاکتورهای فروش",
  },
  {
    key: "purchases" as const,
    title: "فاکتور خرید",
    description: "مجموع همه فاکتورهای خرید",
  },
  {
    key: "cancelled" as const,
    title: "باطل شده",
    description: "مجموع فاکتورهای باطل شده",
  },
];

export default function AccountingInvoicesKpis({
  onBuyCredit,
}: {
  onBuyCredit: () => void;
}) {
  const { data } = useApiQuery<SummaryResponse>({
    url: GetApi.accountingInvoicesSummary.url,
    queryKey: GetApi.accountingInvoicesSummary.key,
  });

  const summary = data ? (isSummary(data) ? data : data.data) : undefined;

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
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
      <AccountingInvoiceCreditCard onBuy={onBuyCredit} />
    </div>
  );
}
