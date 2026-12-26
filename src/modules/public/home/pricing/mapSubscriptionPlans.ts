import { PLANS, type PlanFeature } from "./plans";
import type { SubscriptionPlanItem } from "./subscriptionPlans.types";

export type DisplayPlan = {
  code: string;
  title: string;
  description: string;
  price: number;
  features: PlanFeature[];
};

export function mapPurchasablePlans(
  items: SubscriptionPlanItem[] | undefined,
): DisplayPlan[] {
  return (items ?? [])
    .filter((item) => item.purchasable)
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .map((item) => {
      const catalog = PLANS.find((plan) => plan.code === item.code);
      return {
        code: item.code,
        title: item.title,
        description: catalog?.description ?? "",
        price: item.priceToman,
        features: catalog?.features ?? [],
      };
    });
}
