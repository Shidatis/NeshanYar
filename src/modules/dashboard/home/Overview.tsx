import DashboardCard from "@/components/DashboardCard";
import React from "react";
import { cn } from "st/utils/utils";

type IOverviewState = "empty" | "hasData";

type IKpiTone = "success" | "error" | "accent";

interface IKpiItem {
  label: string;
  value: string;
  hint: string;
  tone: IKpiTone;
}

const KPI_ITEMS: IKpiItem[] = [
  {
    label: "فرصت‌های فعال",
    value: "۲۴",
    hint: "↑ ۴ فرصت جدید این ماه",
    tone: "success",
  },
  {
    label: "پیش‌فاکتورهای باز",
    value: "۸",
    hint: "۳ مورد منتظر پاسخ",
    tone: "accent",
  },
  {
    label: "فروش این ماه",
    value: "۱۲۰ م.ت",
    hint: "↑ ۱۸٪ نسبت به ماه قبل",
    tone: "success",
  },
  {
    label: "اقدام‌های عقب‌افتاده",
    value: "۳",
    hint: "نیازمند بررسی",
    tone: "error",
  },
];

const TONE_CLASS: Record<IKpiTone, string> = {
  success: "text-font-success",
  error: "text-font-error",
  accent: "text-font-accent",
};

interface IOverviewProps {
  state?: IOverviewState;
}

const Overview = ({ state = "empty" }: IOverviewProps) => {
  const isEmpty = state === "empty";

  return (
    <div
      className={cn(
        "gap-24x p-24x col-span-2 flex flex-col",
        // Mobile: gray section band (282:17579)
        "bg-surface-default",
        // Tablet+: no section band; sits in grid beside QuickAccess
        "md:bg-transparent md:p-0",
        "lg:order-3 lg:col-span-1 lg:h-full",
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
          "md:bg-surface-default",
          "lg:h-full",
        )}
      >
        {/* Tablet/Desktop: title inside */}
        <h5 className="heading-b5 text-font-default hidden w-full text-start md:block">
          {isEmpty ? "نمای کلی" : "نمای کلی کسب‌وکار"}
        </h5>

        {isEmpty ? (
          <div className="gap-8x flex w-full flex-col text-start lg:flex-1 lg:justify-center">
            <h5 className="heading-b5 text-font-default">
              هنوز داده‌ای برای نمایش ندارید
            </h5>
            <p className="body-Mbase text-font-default">
              با ثبت مشتری، فرصت فروش و پروژه، وضعیت کسب‌وکار شما در این بخش
              نمایش داده می‌شود.
            </p>
          </div>
        ) : (
          <div className="gap-8x grid w-full grid-cols-2 lg:h-full xl:flex xl:flex-wrap ">
            {KPI_ITEMS.map((item) => (
              <div
                key={item.label}
                className="gap-8x rounded-12r border-border-subtle bg-surface-defaultWhite p-16x flex  min-w-0 flex-col justify-center border lg:flex-1"
              >
                <div className="gap-8x flex flex-col text-start">
                  <p className="heading-6 text-font-neutral">{item.label}</p>
                  <p className="heading-b5 text-font-default">{item.value}</p>
                </div>
                <p
                  className={cn("caption-md text-start", TONE_CLASS[item.tone])}
                >
                  {item.hint}
                </p>
              </div>
            ))}
          </div>
        )}
      </DashboardCard>
    </div>
  );
};

export default Overview;
