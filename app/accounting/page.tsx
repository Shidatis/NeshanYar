import { IconClockCircle, IconHome } from "icons";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.accountingHome.label,
};

const metrics = [
  { label: "اسناد ثبتی", description: "کل اسناد ثبت شده " },
  { label: "ارزش موجودی فعلی انبار", description: "میلیون تومان" },
  { label: "کل بستانکاری", description: "میلیون تومان" },
  {
    label: "کالاها",
    description: "همه کالاهای ثبت شده",
  },
];

const setupSteps = [
  { label: "اشخاص", description: "تعریف و مدیریت مشتریان و تأمین‌کنندگان" },
  { label: "کالاها و خدمات", description: "تعریف اقلام خرید و فروش" },
  { label: "فاکتورها", description: "خرید، فروش و برگشت‌ها" },
  { label: "دریافت و پرداخت", description: "بانک، صندوق، تنخواه و چک‌ها" },
];

const panelClassName =
  "rounded-12r border border-border-subtle bg-surface-defaultWhite";

function ComingSoonBadge() {
  return (
    <span className="bg-surface-brandSubtle text-font-brand caption-md gap-4x py-4x px-8x inline-flex w-fit items-center rounded-full">
      <IconClockCircle className="size-4 shrink-0" aria-hidden="true" />
      به‌زودی
    </span>
  );
}

export default function AccountingDashboardPage() {
  return (
    <div className="p-16x gap-16x text-font-default flex flex-col md:p-0">
      <header className="gap-4x flex flex-col">
        <h1 className="heading-b5 gap-8x flex items-center">
          <IconHome className="text-font-neutral size-5" aria-hidden="true" />
          پنل حسابداری
        </h1>
        <p className="body-base text-font-neutral">
          به سیستم حسابداری تابلویار خوش آمدید.
        </p>
      </header>

      <div className="gap-16x grid  sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ label, description }) => (
          <article
            key={label}
            className="rounded-12r border-border-subtle bg-surface-defaultWhite p-16x gap-8x hover:border-border-brand flex flex-col items-center border transition-colors"
          >
            <h2 className="heading-6 text-font-neutral w-full">{label}</h2>
            <div className="flex w-full justify-center">
              <ComingSoonBadge />
            </div>
            <p className="caption-md text-font-neutral w-full">{description}</p>
          </article>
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
          <div
            className="bg-surface-brandSubtle rounded-12r gap-12x flex min-h-40 flex-col items-center justify-center sm:min-h-48"
            role="status"
          >
            <span className="bg-surface-defaultWhite text-font-brand flex size-12 items-center justify-center rounded-full">
              <IconClockCircle className="size-6" aria-hidden="true" />
            </span>
            <p className="heading-b6 text-font-brand">به‌زودی</p>
          </div>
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
