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
  workspaceId?: string;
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
