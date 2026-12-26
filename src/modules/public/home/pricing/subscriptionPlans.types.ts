export type SubscriptionPlanEntitlements = {
  features?: Record<string, boolean>;
  quotas?: Record<string, number | null>;
  tiers?: Record<string, string>;
};

export type SubscriptionPlanItem = {
  code: string;
  title: string;
  rank: number;
  priceToman: number;
  entitlements: SubscriptionPlanEntitlements;
  purchasable: boolean;
};

export type SubscriptionPlanDuration = {
  months: number;
  baseDays: number;
  bonusDays: number;
  days: number;
  discountPercent: number;
};

export type SubscriptionPlansResponse = {
  data: {
    items: SubscriptionPlanItem[];
    durations: SubscriptionPlanDuration[];
  };
};
