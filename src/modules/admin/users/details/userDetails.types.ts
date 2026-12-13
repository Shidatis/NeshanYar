import { PLAN_CODES } from "@/constants/constants";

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

export type AdminUserWorkspaceTransaction = {
  id: string;
  amountToman?: number | null;
  authority?: string | null;
  refId?: string | null;
  receiptUrl?: string | null;
  createdAt?: string | null;
  status: "pending" | "succeeded" | "failed";
  targetPlanCode: (typeof PLAN_CODES)[number]["id"];
  transactionType?: string | null;
};

/** Manual grant / offline payment rows for admin user workspace. */
export type AdminUserManualPayment = {
  id: string;
  planCode?: (typeof PLAN_CODES)[number]["id"] | null;
  planTitle?: string | null;
  months?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  amountToman?: number | null;
  status: "paid" | "pending" | "failed";
  receiptUrl?: string | null;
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
