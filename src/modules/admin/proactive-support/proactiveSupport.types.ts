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

export type ProactiveLogStatus = "success" | "fail";

export type ProactiveLogSection =
  | "auth"
  | "workspace"
  | "customer"
  | "sales"
  | "action"
  | "proforma"
  | "design"
  | "accounting"
  | "inventory"
  | "sms"
  | "loan"
  | "subscription"
  | "ticket"
  | "chat"
  | "other";

export type ProactiveLogItem = {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  workspaceId: string;
  workspaceName: string;
  section: ProactiveLogSection | string;
  sectionTitle: string;
  page: string;
  activity: string;
  status: ProactiveLogStatus | string;
  statusLabel: string;
  message: string;
  createdAt: string;
};

export type ProactiveLogsListResponse = {
  data?: {
    total: number;
    page: number;
    limit: number;
    items: ProactiveLogItem[];
  };
};

export const PROACTIVE_LOG_SECTION_LABEL: Record<ProactiveLogSection, string> = {
  auth: "ورود",
  workspace: "میزکار",
  customer: "مشتریان",
  sales: "فروش",
  action: "اقدام",
  proforma: "پیش‌فاکتور",
  design: "طراحی",
  accounting: "حسابداری",
  inventory: "انبار",
  sms: "پیامک",
  loan: "وام",
  subscription: "اشتراک",
  ticket: "تیکت",
  chat: "گفتگو",
  other: "سایر",
};

export const PROACTIVE_LOG_SECTIONS = Object.keys(
  PROACTIVE_LOG_SECTION_LABEL,
) as ProactiveLogSection[];

export const getProactiveLogStatusMeta = (status: string) =>
  status === "fail"
    ? { color: "error" as const }
    : { color: "success" as const };

export const getProactiveUrgencyMeta = (urgent: boolean) =>
  urgent
    ? { label: "فوری", color: "accent" as const }
    : { label: "معمولی", color: "success" as const };

export type ProactiveRuleKind = "signal" | "error";
export type ProactiveRulePriority = "normal" | "urgent";

export type ProactiveRuleItem = {
  kind: ProactiveRuleKind | string;
  code: string;
  title: string;
  group: string;
  groupTitle: string;
  priority: ProactiveRulePriority | string;
  priorityLabel: string;
  enabled: boolean;
};

export type ProactiveRulesListResponse = {
  data?: {
    total: number;
    page: number;
    limit: number;
    items: ProactiveRuleItem[];
  };
};

export type ProactiveRulePatchBody = {
  enabled: boolean;
  priority: ProactiveRulePriority | string;
};

