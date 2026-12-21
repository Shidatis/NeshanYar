"use client";

import SectionTitle from "@/components/SectionTitle";
import { useState } from "react";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import PlanCard from "../home/pricing/PlanCard";
import {
  getPlanPeriodPricing,
  PLAN_BILLING_PERIODS,
  PLANS,
  type PlanBillingPeriod,
} from "../home/pricing/plans";

const SelectPlan = () => {
  const [billingMonths, setBillingMonths] = useState<PlanBillingPeriod>(1);

  const selectedPeriod =
    PLAN_BILLING_PERIODS.find((period) => period.months === billingMonths) ??
    PLAN_BILLING_PERIODS[0];

  return (
    <section className="py-48x lg:py-64x before:from-primary-200 before:to-primary-50 relative before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-linear-to-l">
      <div className="gap-40x home-section-x flex flex-col items-center">
        <SectionTitle className="items-center text-center">
          مدل اشتراک مورد نظر خود را انتخاب کنید
        </SectionTitle>
        <div data-reveal="pricing" className="gap-16x flex w-full flex-col">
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

export default SelectPlan;
