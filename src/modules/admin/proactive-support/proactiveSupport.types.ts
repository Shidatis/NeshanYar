export type ProactiveSignalStatus = "open" | string;

export type ProactiveDashboardGroup = {
  code: string;
  title: string;
  activeCategoryCount: number;
};

export type ProactiveDashboardSignal = {
  id: string;
  code: string;
  codeTitle: string;
  group: string;
  groupTitle: string;
  title: string;
  summary: string;
  userId: string;
  userName: string;
  userPhone: string;
  workspaceId: string;
  workspaceName: string;
  metricCount: number;
  occurrenceCount: number;
  urgent: boolean;
  status: ProactiveSignalStatus;
  statusLabel: string;
  openedAt: string;
  lastSeenAt: string;
};

export type ProactiveDashboardError = {
  id: string;
  code: string;
  title: string;
  lastMessage: string;
  occurrenceCount: number;
  affectedUserCount: number;
  urgent: boolean;
  hasFollowUp: boolean;
  lastOccurredAt: string;
};

export type ProactiveGroupedKind = "signal" | "error" | string;

export type ProactiveDashboardGrouped = {
  kind: ProactiveGroupedKind;
  ref: string;
  code: string;
  title: string;
  affectedCount: number;
  lastAt: string;
};

export type ProactiveDashboardData = {
  groups: ProactiveDashboardGroup[];
  latestSignals: ProactiveDashboardSignal[];
  latestErrors: ProactiveDashboardError[];
  grouped: ProactiveDashboardGrouped[];
};

export type ProactiveDashboardResponse = {
  data?: ProactiveDashboardData;
};

export type ProactiveOptionDto = {
  code: string;
  title: string;
};

export type ProactiveSortOption = "newest" | "oldest";
export type ProactiveUserIssuesOption = "all" | "signals" | "errors";

export type ProactiveOptionsData = {
  groups: ProactiveOptionDto[];
  signals: ProactiveOptionDto[];
  sorts: ProactiveSortOption[];
  userIssues: ProactiveUserIssuesOption[];
  signalUrgentAfter: number;
  errorUrgentAfter: number;
};

export type ProactiveOptionsResponse = {
  data?: ProactiveOptionsData;
};

export type ProactiveGroupCategory = {
  code: string;
  title: string;
  openCount: number;
};

export type ProactiveGroupDetailData = {
  code: string;
  title: string;
  total: number;
  newCount: number;
  urgentCount: number;
  categories: ProactiveGroupCategory[];
};

export type ProactiveGroupDetailResponse = {
  data?: ProactiveGroupDetailData;
};

export type ProactiveGroupModalPayload = {
  code: string;
  title?: string;
};

export type ProactiveSignalsListResponse = {
  data?: {
    total: number;
    page: number;
    limit: number;
    items: ProactiveDashboardSignal[];
  };
};

export type ProactiveSignalFollowUp = {
  id: string;
  note: string;
  adminUserId: string;
  adminName: string;
  createdAt: string;
};

export type ProactiveSignalDetailData = ProactiveDashboardSignal & {
  followUps: ProactiveSignalFollowUp[];
};

export type ProactiveSignalDetailResponse = {
  data?: ProactiveSignalDetailData;
};

export type ProactiveErrorItem = {
  id: string;
  code: string;
  title: string;
  lastMessage: string;
  occurrenceCount: number;
  affectedUserCount: number;
  urgent: boolean;
  hasFollowUp: boolean;
  lastOccurredAt: string;
};

export type ProactiveErrorsListResponse = {
  data?: {
    total: number;
    page: number;
    limit: number;
    items: ProactiveErrorItem[];
  };
};

export type ProactiveErrorAffectedUser = {
  userId: string;
  userName: string;
  userPhone: string;
  workspaceId: string;
  workspaceName: string;
  hitCount: number;
  lastMessage: string;
  lastOccurredAt: string;
};

export type ProactiveErrorDetailData = ProactiveErrorItem & {
  dismissed: boolean;
  users: ProactiveErrorAffectedUser[];
  followUps: ProactiveSignalFollowUp[];
};

export type ProactiveErrorDetailResponse = {
  data?: ProactiveErrorDetailData;
};

export type ProactiveUserItem = {
  userId: string;
  userName: string;
  userPhone: string;
  workspaceId: string;
  workspaceName: string;
  signalCount: number;
  errorCount: number;
  lastActivityAt: string;
};

export type ProactiveUsersListResponse = {
  data?: {
    total: number;
    page: number;
    limit: number;
    items: ProactiveUserItem[];
  };
};

export const getProactiveUrgencyMeta = (urgent: boolean) =>
  urgent
    ? { label: "فوری", color: "accent" as const }
    : { label: "معمولی", color: "success" as const };

