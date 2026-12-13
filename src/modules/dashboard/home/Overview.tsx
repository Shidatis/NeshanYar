"use client";

import DashboardCard from "@/components/DashboardCard";
import KpiCard from "@/components/KpiCard";
import { useDeferredLoading } from "st/components/Table/hook/tableHook";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import type { DashboardKpis } from "./dashboard.types";
import { useDashboard } from "./useDashboard";

type IKpiTone = "success" | "error" | "accent";

interface IKpiItem {
  title: string;
  value?: number;
  valueText?: string;
  description: string;
  tone: IKpiTone;
}

function formatSalesAmount(amountToman: number): string {
  const million = Math.round((amountToman / 1_000_000) * 10) / 10;
  const amount = Number.isInteger(million)
    ? formatNumber(million)
    : formatNumber(Number(million.toFixed(1)));
  return `${amount} م.ت`;
}

function buildKpiItems(kpis: DashboardKpis): IKpiItem[] {
  const change = kpis.salesThisMonth.changePercent;

  return [
    {
      title: "فرصت‌های فعال",
      value: kpis.activeOpportunities.count,
      description: `${formatNumber(kpis.activeOpportunities.newThisMonthCount)} فرصت جدید این ماه`,
      tone: "success",
    },
    {
      title: "پیش‌فاکتورهای باز",
      value: kpis.openProformas.count,
      description: `${formatNumber(kpis.openProformas.awaitingResponseCount)} مورد منتظر پاسخ`,
      tone: "accent",
    },
    {
      title: "فروش این ماه",
      valueText: formatSalesAmount(kpis.salesThisMonth.amountToman),
      description: `${formatNumber(change)}٪ نسبت به ماه قبل`,
      tone: change < 0 ? "error" : "success",
    },
    {
      title: "اقدام‌های عقب‌افتاده",
      value: kpis.overdueActions.count,
      description: "نیازمند بررسی",
      tone: "error",
    },
  ];
}

const TONE_DESCRIPTION_CLASS: Record<IKpiTone, string> = {
  success: "text-font-success",
  error: "text-font-error",
  accent: "text-font-accent",
};

const KPI_GRID_CLASS =
  "gap-8x grid w-full grid-cols-2 lg:h-full xl:flex xl:flex-wrap";

function OverviewKpiSkeleton() {
  return (
    <div className={KPI_GRID_CLASS} role="status" aria-label="در حال بارگذاری">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          aria-hidden
          className="gap-8x rounded-12r border-border-subtle bg-surface-defaultWhite p-16x flex min-w-0 flex-col border lg:flex-1"
        >
          <span
            className="table-shimmer rounded-6r h-5 w-2/3"
            style={{ animationDelay: `${index * 90}ms` }}
          />
          <span
            className="table-shimmer rounded-6r h-7 w-1/3"
            style={{ animationDelay: `${index * 90 + 40}ms` }}
          />
          <span
            className="table-shimmer rounded-6r h-4 w-4/5"
            style={{ animationDelay: `${index * 90 + 80}ms` }}
          />
        </div>
      ))}
    </div>
  );
}

const Overview = () => {
  const { kpis, isLoading } = useDashboard();
  const showSkeleton = useDeferredLoading(isLoading && !kpis);
  const isEmpty = !isLoading && !kpis;

  return (
    <div
      className={cn(
        "gap-24x p-24x col-span-2 flex flex-col",
        // Mobile: gray section band (282:17579)
        "bg-surface-dash-overview",
        // Tablet+: no section band; sits in grid beside QuickAccess
        "md:bg-transparent md:p-0",
        "lg:col-span-1 lg:h-full lg:min-w-0",
      )}
    >
      {/* Mobile: title outside */}
      <h5 className="heading-b5 text-font-default md:hidden">
        نمای کلی کسب‌وکار
      </h5>

      <DashboardCard
        className={cn(
          "rounded-16r flex flex-col",
          isEmpty ? "gap-24x p-32x md:p-32x" : "gap-16x p-24x md:p-24x",
          // Mobile: white card on gray section (no border)
          "bg-surface-defaultWhite",
          // Tablet+: gray card with title inside
          "md:bg-surface-dash-overview",
          "lg:h-full",
        )}
      >
        {/* Tablet/Desktop: title inside */}
        <h5 className="heading-b5 text-font-default hidden w-full text-start md:block">
          {isEmpty ? "نمای کلی" : "نمای کلی کسب‌وکار"}
        </h5>

        {kpis ? (
          <div className={KPI_GRID_CLASS}>
            {buildKpiItems(kpis).map((item) => (
              <KpiCard
                key={item.title}
                title={item.title}
                value={item.value}
                valueText={item.valueText}
                description={item.description}
                descriptionClassName={TONE_DESCRIPTION_CLASS[item.tone]}
                color="white"
                variant="outlined"
                className="min-w-0 lg:flex-1"
              />
            ))}
          </div>
        ) : showSkeleton ? (
          <OverviewKpiSkeleton />
        ) : isLoading ? (
          <div className="min-h-48" aria-busy aria-label="در حال بارگذاری" />
        ) : (
          <div className="gap-8x flex w-full flex-col text-start lg:flex-1 lg:justify-center">
            <h5 className="heading-b5 text-font-default">
              هنوز داده‌ای برای نمایش ندارید
            </h5>
            <p className="body-Mbase text-font-default">
              با ثبت مشتری، فرصت فروش و پروژه، وضعیت کسب‌وکار شما در این بخش
              نمایش داده می‌شود.
            </p>
          </div>
        )}
      </DashboardCard>
    </div>
  );
};

export default Overview;
