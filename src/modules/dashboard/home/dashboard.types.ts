export type DashboardTaskBadge = "high_priority" | "overdue";

export type DashboardTaskRelatedType = "sales_opportunity";

export type DashboardTodayTask = {
  id: string;
  title: string;
  dueAt: string;
  badge: DashboardTaskBadge;
  badgeLabel: string;
  relatedType: DashboardTaskRelatedType;
  salesOpportunityId: string;
  salesOpportunityTitle: string;
  customerPhone: string;
  customerId?: string;
  customerName?: string;
  ownerUserId?: string | null;
  ownerName?: string | null;
};

export type DashboardData = {
  todayTasks: DashboardTodayTask[];
};

export type DashboardResponse = {
  data: DashboardData;
};
