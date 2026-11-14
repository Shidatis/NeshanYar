"use client";
import SectionTitle from "@/components/SectionTitle";
import React, { useState } from "react";
import type { Key } from "react-aria-components";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import PlanCard from "../home/pricing/PlanCard";
import {
  PLAN_DESCRIPTION,
  PLAN_FEATURES,
  PLANS,
} from "../home/pricing/Pricing";

const PERIODS = [
  { id: "monthly", label: "ماهانه" },
  { id: "3months", label: "۳ ماهه" },
  { id: "6months", label: "۶ ماهه" },
  { id: "yearly", label: "سالانه" },
];

const SelectPlan = () => {
  const [period, setPeriod] = useState<Key>(PERIODS[0].id);

  return (
    <section className=" py-48x lg:py-64x before:from-primary-200 before:to-primary-50 relative before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-linear-to-l">
      <div className="gap-40x home-section-x flex flex-col items-center">
        <div className="gap-16x flex flex-col items-center text-center">
          <SectionTitle className="items-center">
            دوره اشتراک را انتخاب کنید
          </SectionTitle>
          <RSegmentedTabs
            ariaLabel="دوره اشتراک"
            items={PERIODS}
            value={period}
            onSelectChange={setPeriod}
            indicator
            className="mx-auto md:w-fit"
            tabListClassName="border-border-subtle bg-surface-defaultWhite p-8x gap-8x! md:gap-16x! w-full flex-col! border md:flex-row! md:rounded-full!"
            indicatorClassName="bg-primary-600 rounded-full! border-0 shadow-none"
            tabClassName="body-base text-font-default p-8x w-full flex-none rounded-full! border-0 whitespace-nowrap transition-colors hover:bg-transparent hover:text-font-brand data-[selected=true]:text-font-inverse data-[selected=true]:shadow-none data-[selected=true]:hover:text-font-inverse md:w-[120px]"
          />
        </div>
        <div
          data-reveal="pricing"
          className="gap-16x  flex max-w-7xl flex-col items-center justify-center md:flex-row md:items-stretch"
        >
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

export default SelectPlan;
