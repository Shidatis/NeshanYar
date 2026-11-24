import KpiCard from "@/components/KpiCard";
import { IconHome } from "icons";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.accountingHome.label,
};

const metrics = [
  { label: "مشتریان", value: 30, description: "کل حساب‌های کاربری" },
  { label: "تأمین‌کنندگان", value: 16, description: "مجموع تأمین‌کنندگان" },
  { label: "کالاها", value: 320, description: "همه کالاهای ثبت‌شده" },
  {
    label: "فاکتورها",
    value: 1000,
    description: "مجموع فاکتورهای خرید و فروش",
  },
];

const setupSteps = [
  { label: "اشخاص", description: "تعریف و مدیریت مشتریان و تأمین‌کنندگان" },
  { label: "کالاها و خدمات", description: "تعریف اقلام خرید و فروش" },
  { label: "فاکتورها", description: "خرید، فروش و برگشت‌ها" },
  { label: "دریافت و پرداخت", description: "بانک، صندوق، تنخواه و چک‌ها" },
];

const monthlyTrend = [
  76, 62, 57, 58, 53, 31, 47, 26, 32, 40, 28, 37, 51, 34, 41, 32, 26,
];
const trendPoints = monthlyTrend.map((y, index) => ({
  x: (index / (monthlyTrend.length - 1)) * 100,
  y,
}));
const trendOutline = trendPoints.map(({ x, y }) => `${x}% ${y}%`).join(", ");
const trendStroke = [...trendPoints]
  .reverse()
  .map(({ x, y }) => `${x}% calc(${y}% + 1.5px)`)
  .join(", ");
const days = Array.from({ length: 31 }, (_, index) => index + 1);
const formatNumber = new Intl.NumberFormat("fa-IR", { useGrouping: false });
const panelClassName =
  "rounded-12r border border-border-subtle bg-surface-defaultWhite";

export default function AccountingDashboardPage() {
  return (
    <div className="p-16x gap-16x text-font-default flex flex-col md:p-0">
      <header className="gap-4x flex flex-col">
        <h1 className="heading-b5 gap-8x flex items-center">
          <IconHome className="text-font-neutral size-5" aria-hidden="true" />
          {AllTab.accountingHome.label}
        </h1>
        <p className="body-base text-font-neutral">
          به سیستم حسابداری تابلویار خوش آمدید.
        </p>
      </header>

      <div className="gap-16x grid  sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ label, value, description }) => (
          <KpiCard
            key={label}
            title={label}
            value={value}
            description={description}
            descriptionClassName="text-font-neutral"
            color="white"
            variant="outlined"
          />
        ))}
      </div>

      <div className="gap-12x grid items-start lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)]">
        <section
          className={`${panelClassName} gap-16x p-16x flex flex-col lg:col-start-2 lg:row-start-1`}
        >
          <header className="gap-8x flex flex-col">
            <h2 className="heading-b6">روند درآمد</h2>
            <p className="body-base text-font-neutral">
              روند ماهانه خرید و فروش خالص
            </p>
          </header>
          <figure
            dir="ltr"
            role="img"
            aria-label="نمودار نمونه روند درآمد در ۳۱ روز با روند کلی صعودی"
          >
            <div className="border-border-subtle relative mx-1 h-40 border-b sm:h-48">
              {[24, 41, 58, 75, 92].map((top) => (
                <div
                  key={top}
                  className="border-border-subtle absolute inset-x-0 border-t border-dashed opacity-60"
                  style={{ top: `${top}%` }}
                />
              ))}
              <div
                className="absolute inset-0 bg-linear-to-b from-teal-500/40 to-transparent"
                style={{
                  clipPath: `polygon(0% 100%, ${trendOutline}, 100% 100%)`,
                }}
              />
              <div
                className="absolute inset-0 bg-teal-600 dark:bg-teal-400"
                style={{ clipPath: `polygon(${trendOutline}, ${trendStroke})` }}
              />
              {trendPoints.map(({ x, y }) => (
                <span
                  key={x}
                  className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-600 dark:bg-teal-400"
                  style={{ left: `${x}%`, top: `${y}%` }}
                />
              ))}
            </div>
            <div
              aria-hidden="true"
              className="pt-8x text-font-neutral caption-sm flex justify-between tabular-nums"
            >
              {days.map((day) => (
                <span
                  key={day}
                  className={day % 5 === 1 ? "" : "hidden xl:inline"}
                >
                  {formatNumber.format(day)}
                </span>
              ))}
            </div>
          </figure>
        </section>

        <section
          className={`${panelClassName} gap-16x p-16x flex flex-col lg:col-start-1 lg:row-start-1`}
        >
          <header className="gap-8x flex flex-col">
            <h2 className="heading-b6">مراحل شروع کار در سیستم حسابداری</h2>
            <p className="body-base text-font-neutral">
              ابتدا مشتریان و تأمین‌کنندگان خود را تعریف کنید، سپس کالاها و
              خدمات را اضافه کنید و فاکتور ثبت کنید.
            </p>
          </header>
          <dl className="gap-12x grid grid-cols-1 sm:grid-cols-2">
            {setupSteps.map(({ label, description }) => (
              <div
                key={label}
                className="bg-surface-default rounded-12r gap-8x p-12x flex flex-col"
              >
                <dt className="heading-b6">{label}</dt>
                <dd className="body-base text-font-neutral">{description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
