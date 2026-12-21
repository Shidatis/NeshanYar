export type SubscriptionSource =
  | "trial"
  | "purchase"
  | "system"
  | "admin"
  | (string & {});

export type CurrentSubscription = {
  workspaceId: string;
  planCode: string;
  planTitle: string;
  status: string;
  source: SubscriptionSource;
  startsAt: string;
  endsAt: string | null;
  priceToman: number;
};

export type CurrentSubscriptionResponse = {
  data?: CurrentSubscription;
  meta?: Record<string, unknown>;
};
