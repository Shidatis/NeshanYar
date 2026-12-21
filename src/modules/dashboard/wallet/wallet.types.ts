import type {
  PlanBillingPeriod,
  PlanCode,
} from "@/modules/public/home/pricing/plans";

export type SubscriptionActivation = "now" | "after_current";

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
  planCode: PlanCode | "free";
  months?: PlanBillingPeriod;
  activation?: SubscriptionActivation;
  workspaceId?: string;
};

export type CheckoutPreview = {
  current: {
    planCode: string;
    planTitle: string;
    remainingDays: number;
  };
  planCode: string;
  planTitle: string;
  months: number;
  durationDays: number;
  listPriceToman: number;
  remainingCreditToman: number;
  creditToman: number;
  payableToman: number;
  activation: SubscriptionActivation;
  canChooseActivation: boolean;
  startsAt: string;
  endsAt: string;
};

export type CheckoutPreviewResponse = {
  data: CheckoutPreview;
};

export type BuySubscriptionPayload = {
  workspaceId: string;
};

export type CheckoutResponse = {
  data: {
    paymentId: string;
    authority: string | null;
    paymentUrl: string | null;
    amountToman: number;
    planCode: string;
    paid: boolean;
    gatewayAmountToman: number;
    walletAmountToman: number;
  };
  meta?: Record<string, unknown>;
};

export type WalletBalance = {
  balanceToman: number;
};

export type WalletResponse =
  | WalletBalance
  | {
      data: WalletBalance;
    };

export type WalletTopupBody = {
  amountToman: number;
};

export type WalletTopupResponse = {
  data: {
    topupId: string;
    amountToman: number;
    authority: string;
    paymentUrl: string;
  };
  meta?: Record<string, unknown>;
};

/** Query `kind` on /dashboard/payment-verify */
export type PaymentVerifyKind = "subscription" | "sms" | "topup";

/** Body for POST verify endpoints (Zarinpal callback values, lowercase keys). */
export type PaymentVerifyBody = {
  authority: string;
  status: string;
};

export function getWalletBalanceToman(
  response: WalletResponse | undefined,
): number | undefined {
  if (!response) return undefined;
  if ("balanceToman" in response && typeof response.balanceToman === "number") {
    return response.balanceToman;
  }
  if (
    "data" in response &&
    response.data &&
    typeof response.data.balanceToman === "number"
  ) {
    return response.data.balanceToman;
  }
  return undefined;
}
