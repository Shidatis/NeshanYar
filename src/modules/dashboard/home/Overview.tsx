import DashboardCard from "@/components/DashboardCard";
import KpiCard from "@/components/KpiCard";
import { cn } from "st/utils/utils";

type IOverviewState = "empty" | "hasData";

type IKpiTone = "success" | "error" | "accent";

interface IKpiItem {
  title: string;
  value?: number;
  valueText?: string;
  description: string;
  tone: IKpiTone;
}

const KPI_ITEMS: IKpiItem[] = [
  {
    title: "فرصت‌های فعال",
    value: 24,
    description: "↑ ۴ فرصت جدید این ماه",
    tone: "success",
  },
  {
    title: "پیش‌فاکتورهای باز",
    value: 8,
    description: "۳ مورد منتظر پاسخ",
    tone: "accent",
  },
  {
    title: "فروش این ماه",
    valueText: "۱۲۰ م.ت",
    description: "↑ ۱۸٪ نسبت به ماه قبل",
    tone: "success",
  },
  {
    title: "اقدام‌های عقب‌افتاده",
    value: 3,
    description: "نیازمند بررسی",
    tone: "error",
  },
];

const TONE_DESCRIPTION_CLASS: Record<IKpiTone, string> = {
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
          <div className="gap-8x grid w-full grid-cols-2 lg:h-full xl:flex xl:flex-wrap">
            {KPI_ITEMS.map((item) => (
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
        )}
      </DashboardCard>
    </div>
  );
};

export default Overview;
