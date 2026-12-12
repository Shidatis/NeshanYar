import type { PlanCode } from "@/modules/public/home/pricing/plans";

export type CurrentSubscription = {
  workspaceId: string;
  planCode: string;
  planTitle: string;
  status: string;
  source: string;
  startsAt: string;
  endsAt: string | null;
  priceToman: number;
};

export type CurrentSubscriptionResponse = {
  data: CurrentSubscription;
};

export type StartCheckoutBody = {
  planCode: PlanCode;
};

export type CheckoutResponse = {
  data: {
    paymentId: string;
    authority: string;
    paymentUrl: string;
    amountToman: number;
    planCode: string;
  };
};
