"use client";

import { useState } from "react";
import LoadingSpinner from "st/components/LoadingSpinner";
import RSegmentedTabs from "st/components/Tab/RSegmentedTabs";
import PlanCard from "./PlanCard";
import type { DisplayPlan } from "./mapSubscriptionPlans";
import {
  getDurationPeriodLabel,
  getDurationTabLabel,
  getPlanDisplayPricing,
  getPlanPeriodPricing,
  PLAN_BILLING_PERIODS,
  PLANS,
  type Plan,
} from "./plans";
import { useSubscriptionPlans } from "./useSubscriptionPlans";

type OfferPlan = Pick<Plan, "code" | "title" | "price"> | DisplayPlan;

type PlanOfferGridProps = {
  source?: "static" | "api";
  enabled?: boolean;
  cardsClassName: string;
  tabListClassName?: string;
  onPurchase?: (plan: OfferPlan, months: number) => void;
  pendingPlanCode?: string;
  isPurchasePending?: boolean;
};

const PlanOfferGrid = ({
  source = "static",
  enabled = true,
  cardsClassName,
  tabListClassName,
  onPurchase,
  pendingPlanCode,
  isPurchasePending,
}: PlanOfferGridProps) => {
  const useApi = source === "api";
  const api = useSubscriptionPlans(useApi && enabled);
  const [billingMonths, setBillingMonths] = useState<number | null>(null);

  const durations = useApi ? api.durations : PLAN_BILLING_PERIODS;
  const selectedDuration =
    durations.find((duration) => duration.months === billingMonths) ??
    durations[0];

  if (useApi && (api.isLoading || !selectedDuration)) {
    return <LoadingSpinner fullPage={false} />;
  }

  if (!selectedDuration) {
    return null;
  }

  const plans: Array<Plan | DisplayPlan> = useApi ? api.plans : PLANS;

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
          const pricing = useApi
            ? getPlanPeriodPricing(plan.price, selectedDuration)
            : getPlanDisplayPricing(plan as Plan, selectedDuration);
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
