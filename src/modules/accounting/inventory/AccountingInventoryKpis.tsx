"use client";

import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import type { AccountingInventorySummary } from "./inventory.types";

type ListResponse =
  | {
      items?: unknown[];
      summary?: AccountingInventorySummary;
    }
  | {
      data?: {
        items?: unknown[];
        summary?: AccountingInventorySummary;
      };
    };

const KPIS = [
  {
    key: "total" as const,
    title: "تعداد کالاها",
    description: "مجموع کالاها",
  },
  {
    key: "outOfStock" as const,
    title: "کالاهای بدون موجودی",
    description: "کالاهای ثبت شده بدون موجودی",
  },
  {
    key: "inStock" as const,
    title: "کالاهای دارای موجودی",
    description: "کالاهای ثبت شده دارای موجودی",
  },
];

const getSummary = (
  data: ListResponse | undefined,
): AccountingInventorySummary | undefined => {
  if (!data) return undefined;
  if ("summary" in data && data.summary) return data.summary;
  if ("data" in data && data.data?.summary) return data.data.summary;
  return undefined;
};

export default function AccountingInventoryKpis() {
  const { data } = useListContainer();
  const summary = getSummary(data as ListResponse | undefined);

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-3">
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
