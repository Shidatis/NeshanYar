export type AdminUserWorkspaceSummary = {
  id: string;
  name: string;
  role: string;
  isOwner: boolean;
  memberCount: number;
  planCode?: string | null;
  planTitle?: string | null;
  subscriptionBucket?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
};

export type AdminUserDetailData = {
  id: string;
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  accountStatus?: string | null;
  blockedAt?: string | null;
  createdAt?: string | null;
  workspaces?: AdminUserWorkspaceSummary[];
};

export type AdminUserWorkspaceDetailData = {
  userId: string;
  fullName?: string | null;
  phone?: string | null;
  accountStatus?: string | null;
  workspaceId: string;
  workspaceName?: string | null;
  role?: string | null;
  isOwner?: boolean;
  memberCount?: number;
  planCode?: string | null;
  planTitle?: string | null;
  subscriptionStatus?: string | null;
  subscriptionSource?: string | null;
  subscriptionBucket?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  purchasedSubscriptionCount?: number;
};

export type AdminUserWorkspaceTransaction = {
  id: string;
  targetPlanCode?: string | null;
  amountToman?: number | null;
  status?: string | null;
  authority?: string | null;
  refId?: string | null;
  receiptUrl?: string | null;
  createdAt?: string | null;
};
