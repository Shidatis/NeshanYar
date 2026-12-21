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
  data?: CurrentSubscription;
  meta?: Record<string, unknown>;
};
