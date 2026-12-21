import DashboardCard from "@/components/DashboardCard";
import React from "react";
import { IconAltArrowLeft, IconMonitor } from "icons";
import { cn } from "st/utils/utils";

type IAttentionState = "empty" | "hasData";

type IDotTone = "danger" | "info" | "warning";

interface IAlertItem {
  title: string;
  description: string;
  action: string;
  tone: IDotTone;
}

const ALERT_ITEMS: IAlertItem[] = [
  {
    title: "فرصت فروش بدون پیگیری",
    description: "شرکت نیکان · ۵ روز بدون فعالیت",
    action: "پیگیری",
    tone: "danger",
  },
  {
    title: "تعهد نزدیک به سررسید",
    description: "نصب تابلو آریا · فردا ساعت ۹",
    action: "مشاهده پروژه",
    tone: "info",
  },
  {
    title: "پرداخت معوق",
    description: "فاکتور #۱۱۷ · ۲۵ میلیون تومان",
    action: "ثبت پیگیری",
    tone: "warning",
  },
  {
    title: "پروژه دارای تأخیر",
    description: "تابلو سپهر · ۲ روز از برنامه عقب است",
    action: "مشاهده",
    tone: "warning",
  },
];

const DOT_CLASS: Record<IDotTone, string> = {
  danger: "bg-error-500",
  info: "bg-info-500",
  warning: "bg-warning-500",
};

interface IAttentionNeededProps {
  state?: IAttentionState;
}

const EmptyIcon = () => (
  <div className="rounded-12r border-border-brand bg-surface-brandSubtle p-8x flex size-[50px] shrink-0 items-center justify-center border border-dashed">
    <IconMonitor className="text-font-brand" color="" width={32} height={32} />
  </div>
);

const AlertDot = ({ tone }: { tone: IDotTone }) => (
  <span
    className={cn("size-2.5 shrink-0 rounded-full", DOT_CLASS[tone])}
    aria-hidden
  />
);

const AlertAction = ({ label }: { label: string }) => (
  <button
    type="button"
    className="gap-8x body-Mbase text-font-accent flex shrink-0 items-center"
  >
    {label}
    <IconAltArrowLeft color="" width={24} height={24} />
  </button>
);

const AttentionNeeded = ({ state = "empty" }: IAttentionNeededProps) => {
  const isHasData = state === "hasData";

  return (
    <div
      className={cn(
        "gap-24x p-24x col-span-2 flex flex-col",
        "bg-surface-dash-attention",
        "md:bg-transparent md:p-0",
        "lg:order-4 lg:col-span-3 lg:h-full",
      )}
    >
      <h5 className="heading-b5 text-font-default md:hidden">نیازمند توجه</h5>

      {isHasData ? (
        <>
          {/* Mobile: bordered list with stacked rows + zebra */}
          <div className="rounded-16r border-border-subtle overflow-hidden border md:hidden">
            {ALERT_ITEMS.map((item, index) => (
              <div
                key={item.title}
                className={cn(
                  "gap-12x p-16x flex flex-col items-start",
                  index % 2 === 0
                    ? "bg-surface-accentSubtle"
                    : "bg-surface-defaultWhite",
                )}
              >
                <div className="gap-16x flex w-full items-center">
                  <AlertDot tone={item.tone} />
                  <div className="gap-8x flex min-w-0 flex-1 flex-col text-start">
                    <p className="heading-5 text-font-default">{item.title}</p>
                    <p className="body-base text-font-neutral">
                      {item.description}
                    </p>
                  </div>
                </div>
                <AlertAction label={item.action} />
              </div>
            ))}
          </div>

          {/* Tablet/Desktop: gray card, horizontal rows */}
          <DashboardCard className="bg-surface-dash-attention gap-16x rounded-16r p-24x hidden flex-col md:flex lg:h-full">
            <h5 className="heading-b5 text-font-default w-full text-start">
              نیازمند توجه
            </h5>
            <div className="gap-12x flex w-full flex-col">
              {ALERT_ITEMS.map((item, index) => (
                <div key={item.title} className="flex w-full flex-col">
                  <div className="gap-16x flex w-full items-center">
                    <AlertDot tone={item.tone} />
                    <div className="gap-8x flex min-w-0 flex-1 flex-col text-start">
                      <p className="heading-5 text-font-default">
                        {item.title}
                      </p>
                      <p className="body-base text-font-neutral">
                        {item.description}
                      </p>
                    </div>
                    <AlertAction label={item.action} />
                  </div>
                  {index < ALERT_ITEMS.length - 1 && (
                    <div className="border-border-subtle mt-12x w-full border-t" />
                  )}
                </div>
              ))}
            </div>
          </DashboardCard>
        </>
      ) : (
        <DashboardCard
          className={cn(
            "gap-24x rounded-16r p-32x md:p-32x flex flex-col items-end",
            "border-border-subtle bg-surface-defaultWhite border",
            "md:bg-surface-dash-attention md:items-stretch md:border-0",
            "lg:h-full",
          )}
        >
          <h5 className="heading-b5 text-font-default hidden w-full text-start md:block">
            نیازمند توجه
          </h5>

          <EmptyIcon />

          <div className="gap-8x flex w-full flex-col text-start lg:flex-1 lg:justify-center">
            <h5 className="heading-b5 text-font-default">
              موارد نیازمند توجه اینجا نمایش داده می‌شوند
            </h5>
            <p className="body-Mbase text-font-default">
              با ثبت مشتری و پروژه، موارد مهم و نیازمند رسیدگی در این بخش نمایش
              داده می‌شوند.
            </p>
          </div>
        </DashboardCard>
      )}
    </div>
  );
};

export default AttentionNeeded;
