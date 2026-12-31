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
  role?: string | null;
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
  hasProductAccess?: boolean;
  isAccountActive?: boolean;
  memberCount?: number;
  customerCount?: number;
  projectCount?: number;
  salesOpportunityCount?: number;
  planCode?: string | null;
  planTitle?: string | null;
  subscriptionStatus?: string | null;
  subscriptionSource?: string | null;
  subscriptionBucket?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  purchasedSubscriptionCount?: number;
};

export type AdminUserNote = {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};
