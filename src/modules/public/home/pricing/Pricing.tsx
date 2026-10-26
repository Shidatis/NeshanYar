import React from "react";
import { IconQuestionCircle } from "icons";
import Button from "st/components/Button";
import PlanCard from "./PlanCard";

const PLAN_DESCRIPTION = "برای آشنایی با امکانات و شروع کار";
const PLAN_FEATURES = [
  "امکانات و محدودیت‌ها بر اساس پلن واقعی تکمیل می‌شوند.",
  "مدیریت مشتریان و ثبت سوابق اولیه",
  "ثبت فرصت‌های فروش در جریان",
];

const PLANS = [
  { title: "شروع", price: 3_000_000 },
  { title: "حرفه‌ای", price: 6_000_000 },
];

const PricingHelpCard = () => (
  <div className="quote-box w-full">
    <div className="quote-lift from-primary-500 to-primary-900 rounded-16r p-24x gap-24x flex min-h-[250px] w-full flex-col justify-center bg-linear-to-br shadow-xl">
      <IconQuestionCircle
        width={36}
        height={36}
        className="quote-wink text-white [&_circle]:fill-white [&_circle]:stroke-white"
      />

      <p className="heading-b5 text-white">
        <span className="quote-part">
          درباره انتخاب اشتراک مناسب سؤال داری؟
        </span>{" "}
        <span className="quote-part [--quote-delay:120ms]">
          با تیم تابلویار در ارتباط باش.
        </span>
      </p>

      <div className="gap-8x flex flex-col sm:flex-row">
        <Button shape="rounded" className="sm:flex-1">
          تماس با پشتیبانی
        </Button>
        <Button color="ghost" shape="rounded" className="sm:flex-1">
          سوالات متداول
        </Button>
      </div>
    </div>
  </div>
);

const Pricing = () => {
  return (
    <section id="pricing" className="py-40x scroll-mt-24">
      <div className="home-section-x gap-40x xl:gap-96x flex flex-col items-center justify-center lg:flex-row lg:items-stretch">
        <div className="gap-40x flex max-w-sm flex-col md:shrink-0">
          <h6 className="text-font-brand heading-b6">تعرفه‌ها و اشتراک</h6>
          <div className="gap-24x flex flex-col">
            <div className="gap-8x flex flex-col">
              <h5 className="heading-b5">
                پلن متناسب با نیاز کسب‌وکارت انتخاب کن
              </h5>
              <div className="from-primary-500 to-primary-700 h-[6px] w-10 rounded-full bg-linear-to-r" />
            </div>
            <p className="body-base">
              امکانات و محدودیت‌های هر اشتراک را مقایسه کن و متناسب با شیوه کار
              و نیازهای کارگاهت تصمیم بگیر.
            </p>
          </div>
          <PricingHelpCard />
        </div>
        <div className="gap-16x flex flex-col items-center justify-center sm:flex-row sm:items-stretch">
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.title}
              title={plan.title}
              description={PLAN_DESCRIPTION}
              price={plan.price}
              periodLabel="ماهانه"
              features={PLAN_FEATURES}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
