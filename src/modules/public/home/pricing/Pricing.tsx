"use client";

import SectionTitle from "@/components/SectionTitle";
import { useState } from "react";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import PlanCard from "./PlanCard";
import {
  getPlanPeriodPricing,
  PLAN_BILLING_PERIODS,
  PLANS,
  type PlanBillingPeriod,
} from "./plans";

const Pricing = () => {
  const [billingMonths, setBillingMonths] = useState<PlanBillingPeriod>(1);

  const selectedPeriod =
    PLAN_BILLING_PERIODS.find((period) => period.months === billingMonths) ??
    PLAN_BILLING_PERIODS[0];

  return (
    <section id="pricing" className="bg-surface-default py-40x scroll-mt-24">
      <div className="home-section-x gap-40x flex flex-col">
        <div className="gap-40x flex flex-col">
          <p className="text-font-brand heading-b6">تعرفه‌ها و اشتراک</p>
          <div className="gap-24x flex flex-col">
            <SectionTitle reveal>
              پلن متناسب با نیاز کسب‌وکارت انتخاب کن
            </SectionTitle>
            <p className="body-base">
              امکانات و محدودیت‌های هر اشتراک را مقایسه کن و متناسب با شیوه کار
              و نیازهای کارگاهت تصمیم بگیر.
            </p>
          </div>
        </div>
        <div
          data-reveal="pricing"
          className="gap-16x flex w-full flex-col"
        >
          <RSegmentedTabs
            ariaLabel="مدت اشتراک"
            tabListClassName="bg-surface-defaultWhite border border-border-subtle"
            value={String(billingMonths)}
            onSelectChange={(key) =>
              setBillingMonths(Number(key) as PlanBillingPeriod)
            }
            items={PLAN_BILLING_PERIODS.map((period) => ({
              id: String(period.months),
              label: period.label,
            }))}
          />
          <div className="gap-16x flex w-full flex-col justify-center md:flex-row">
            {PLANS.map((plan) => {
              const pricing = getPlanPeriodPricing(plan, billingMonths);
              return (
                <PlanCard
                  key={plan.title}
                  title={plan.title}
                  description={plan.description}
                  price={pricing.price}
                  originalPrice={pricing.originalPrice}
                  discountPercent={pricing.discountPercent}
                  periodLabel={selectedPeriod.periodLabel}
                  features={plan.features}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
