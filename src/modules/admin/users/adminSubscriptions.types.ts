export type AdminSubscriptionBucket = "active" | "due_soon" | "expired";

export type AdminSubscriptionStatus = string;

export type AdminSubscriptionSource = string;

export type AdminSubscriptionRow = {
  id: string;
  displayCode: string;
  workspaceId: string;
  workspaceName: string;
  ownerUserId: string;
  ownerFullName: string;
  ownerPhone: string;
  planCode: string;
  planTitle: string;
  status: AdminSubscriptionStatus;
  source: AdminSubscriptionSource;
  bucket: AdminSubscriptionBucket;
  months: number;
  amountToman: number;
  startsAt: string;
  endsAt: string;
};

export type AdminSubscriptionsSummary = {
  active?: number;
  dueSoon?: number;
  endingToday?: number;
  free?: number;
};

export type AdminSubscriptionsListData = {
  total?: number;
  page?: number;
  limit?: number;
  summary?: AdminSubscriptionsSummary;
  items?: AdminSubscriptionRow[];
};

export type AdminSubscriptionValueLabel = {
  value: string;
  label: string;
};

export type AdminSubscriptionPlanOption = {
  code: string;
  title: string;
  rank?: number;
  priceToman?: number;
  purchasable?: boolean;
};

export type AdminSubscriptionsOptionsData = {
  planScopes?: AdminSubscriptionValueLabel[];
  sorts?: AdminSubscriptionValueLabel[];
  buckets?: AdminSubscriptionValueLabel[];
  plans?: AdminSubscriptionPlanOption[];
  dueSoonDays?: number;
};

export type AdminSubscriptionWorkspaceOption = {
  id: string;
  name: string;
  ownerFullName?: string;
};

export type AdminGrantSubscriptionBody = {
  workspaceId: string;
  planCode?: string;
  months?: number;
  day?: number;
};

export type GrantSubscriptionPayload = {
  workspaceId?: string;
  workspaceName?: string;
  bucket?: AdminSubscriptionBucket;
};
