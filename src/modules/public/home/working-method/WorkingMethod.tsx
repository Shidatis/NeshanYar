import { cn } from "tailwind-variants";
import StepCard from "./StepCard";

const STEPS = [
  {
    number: "۰۱",
    title: "مشتری را ثبت کن",
    description: "اطلاعات اولیه مشتری و راه‌های ارتباطی او را وارد کن.",
  },
  {
    number: "۰۲",
    title: "فرصت فروش را بساز",
    description: "نیاز مشتری، وضعیت مذاکره و اطلاعات اولیه سفارش را ثبت کن.",
  },
  {
    number: "۰۳",
    title: "پیگیری بعدی را مشخص کن",
    description:
      "اقدام بعدی و زمان پیگیری را تعیین کن تا فرصت فروش بلاتکلیف نماند.",
  },
  {
    number: "۰۴",
    title: "فرصت را به پروژه تبدیل کن",
    description:
      "پس از نهایی‌شدن فروش، پروژه را ایجاد کن و اطلاعات مرتبط را حفظ کن.",
  },
  {
    number: "۰۵",
    title: "روند کار را بررسی کن",
    description:
      "وضعیت پروژه‌ها و گزارش‌ها را ببین و برای اقدامات بعدی تصمیم بگیر.",
  },
] as const;

const WorkingMethod = () => {
  return (
    <section
      className={cn(
        "py-40x",
        "bg-surface-brandSubtle bg-[radial-gradient(circle_330px_at_93%_85%,color-mix(in_srgb,var(--color-surface-brandMuted)_60%,var(--color-surface-brandSubtle)),transparent)]",
        "relative isolate overflow-hidden",
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-[8%] left-[7%] -z-10  hidden size-[520px] -translate-1/2 scale-60 place-items-center md:grid md:scale-80 lg:scale-100"
      >
        <span className="size-full rounded-full border-[55px] border-[color-mix(in_srgb,var(--color-surface-brandSubtle)_50%,var(--color-surface-defaultWhite))] [grid-area:1/1]" />
        <span className="size-[440px] rounded-full border-40 border-[color-mix(in_srgb,var(--color-surface-brandMuted)_50%,var(--color-surface-brandSubtle))] [grid-area:1/1]" />
      </div>

      <div className="home-section-x gap-40x flex flex-col">
        <h6 className="heading-b6 text-font-brand">نحوه کار با تابلویار</h6>
        <div className="gap-24x flex grow flex-col">
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5">
              از اولین مشتری تا پروژه‌های منظم‌تر، در چند قدم
            </h5>
            <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
          </div>
          <p className="body-base max-w-md">
            لازم نیست همه فرایندهای کسب‌وکارت را یک‌باره تغییر بدهی. از ثبت
            مشتری شروع کن و به‌تدریج مسیر فروش و مدیریت سفارش‌ها را در تابلویار
            پیش ببر.
          </p>
        </div>
        <div className="gap-16x grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {STEPS.map((step, ix) => (
            <StepCard
              key={step.number}
              {...step}
              className={
                ix === STEPS.length - 1 ? "col-span-2 lg:col-span-1" : undefined
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WorkingMethod;
