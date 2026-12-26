"use client";

import { useState } from "react";
import LoadingSpinner from "st/components/LoadingSpinner";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import PlanCard from "./PlanCard";
import {
  getDurationPeriodLabel,
  getDurationTabLabel,
  getPlanPeriodPricing,
} from "./plans";
import type { DisplayPlan } from "./mapSubscriptionPlans";
import { useSubscriptionPlans } from "./useSubscriptionPlans";

type PlanOfferGridProps = {
  enabled?: boolean;
  cardsClassName: string;
  tabListClassName?: string;
  onPurchase?: (plan: DisplayPlan, months: number) => void;
  pendingPlanCode?: string;
  isPurchasePending?: boolean;
};

const PlanOfferGrid = ({
  enabled = true,
  cardsClassName,
  tabListClassName,
  onPurchase,
  pendingPlanCode,
  isPurchasePending,
}: PlanOfferGridProps) => {
  const { plans, durations, isLoading } = useSubscriptionPlans(enabled);
  const [billingMonths, setBillingMonths] = useState<number | null>(null);

  const selectedDuration =
    durations.find((duration) => duration.months === billingMonths) ??
    durations[0];

  if (isLoading || !selectedDuration) {
    return <LoadingSpinner fullPage={false} />;
  }

  return (
    <div className="gap-16x flex w-full flex-col">
      <RSegmentedTabs
        ariaLabel="مدت اشتراک"
        tabListClassName={tabListClassName}
        value={String(selectedDuration.months)}
        onSelectChange={(key) => setBillingMonths(Number(key))}
        items={durations.map((duration) => ({
          id: String(duration.months),
          label: getDurationTabLabel(duration.months),
        }))}
      />
      <div className={cardsClassName}>
        {plans.map((plan) => {
          const pricing = getPlanPeriodPricing(plan.price, selectedDuration);
          return (
            <PlanCard
              key={plan.code}
              title={plan.title}
              description={plan.description}
              price={pricing.price}
              originalPrice={pricing.originalPrice}
              discountPercent={pricing.discountPercent}
              periodLabel={getDurationPeriodLabel(selectedDuration.months)}
              features={plan.features}
              isPending={
                Boolean(isPurchasePending) && pendingPlanCode === plan.code
              }
              onPurchase={
                onPurchase
                  ? () => onPurchase(plan, selectedDuration.months)
                  : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
};

export default PlanOfferGrid;
