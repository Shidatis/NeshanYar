"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import type { AccountingProductsSummary } from "./products.types";

type ListResponse =
  | {
      items?: unknown[];
      summary?: AccountingProductsSummary;
    }
  | {
      data?: {
        items?: unknown[];
        summary?: AccountingProductsSummary;
      };
    };

const KPIS = [
  {
    key: "total" as const,
    title: "کل کالاها و خدمات",
    description: "مجموع کالاها و خدمات",
  },
  {
    key: "products" as const,
    title: "کل کالاها",
    description: "مجموع کالاهای ثبت‌شده",
  },
  {
    key: "services" as const,
    title: "کل خدمات",
    description: "مجموع خدمات ثبت‌شده",
  },
  {
    key: "active" as const,
    title: "تعداد کالاها و خدمات فعال",
    description: "اقلام فعال",
  },
];

const getSummary = (
  data: ListResponse | undefined,
): AccountingProductsSummary | undefined => {
  if (!data) return undefined;
  if ("summary" in data && data.summary) return data.summary;
  if ("data" in data && data.data?.summary) return data.data.summary;
  return undefined;
};

export default function AccountingProductsKpis() {
  const { data } = useListContainer();
  const summary = getSummary(data as ListResponse | undefined);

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
