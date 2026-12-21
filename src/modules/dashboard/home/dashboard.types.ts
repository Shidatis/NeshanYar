import type { SalesOpActionType } from "@/modules/dashboard/opportunity/opportunity.types";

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
  type?: SalesOpActionType;
  typeLabel?: string | null;
};

export type DashboardKpis = {
  activeOpportunities: {
    count: number;
    newThisMonthCount: number;
  };
  openProformas: {
    count: number;
    awaitingResponseCount: number;
  };
  salesThisMonth: {
    amountToman: number;
    changePercent: number;
  };
  overdueActions: {
    count: number;
  };
};

export type DashboardData = {
  todayTasks: DashboardTodayTask[];
  kpis: DashboardKpis;
};

export type DashboardResponse = {
  data: DashboardData;
};
