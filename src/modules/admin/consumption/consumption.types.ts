import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import type { IBadgeColor } from "st/components/Badge";

export type AdminConsumptionStatus = "normal" | "nearLimit" | "exhausted";

export type AdminConsumptionPlanCode =
  | "trial"
  | "basic"
  | "advanced"
  | "professional";

export const EMPTY_VALUE = "—";

export type AdminAiDesignListItem = {
  id: string;
  businessName?: string | null;
  createdAt?: string | null;
  createdBy?: { id?: string | null; fullName?: string | null } | null;
  workspace?: { id?: string | null; name?: string | null } | null;
  totalTokens?: number | null;
  estimatedCostUsd?: number | null;
};

export type AdminAiDesignListResponse = {
  data?: {
    total?: number;
    page?: number;
    limit?: number;
    items?: AdminAiDesignListItem[];
    summary?: Partial<AdminConsumptionSummary> | null;
  };
};

export type AdminAiDesignUsage = {
  model: string;
  effort: string;
  inputTokens: number;
  cachedTokens: number;
  cacheWriteTokens: number;
  cacheWrite12hTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  status: string;
};

export type AdminAiDesignDetail = {
  id: string;
  svg: string;
  widthMm: number;
  heightMm: number;
  businessName: string;
  businessDescription: string;
  primaryColor: string | null;
  textColor: string | null;
  generateLogo: boolean;
  logoDescription: string | null;
  createdAt: string;
  createdBy: { id: string; fullName: string };
  usage: AdminAiDesignUsage;
  workspace: { id: string; name: string };
};

export type AdminAiDesignDetailResponse = {
  data: AdminAiDesignDetail;
};

export type AdminConsumptionItem = {
  id: string;
  userName: string;
  workspaceName: string;
  planCode: AdminConsumptionPlanCode;
  planTitle: string;
  usedTokens: number;
  monthlyQuota: number;
  lastRequestAt: string;
  status: AdminConsumptionStatus;
  statusLabel: string;
};

export type AdminConsumptionSummary = {
  totalTokens: number;
  tokenChangePercent: number;
  activeAiUsers: number;
  totalAccounts: number;
  avgConsumption: number;
  nearQuotaCount: number;
};

export type AdminConsumptionListResponse = {
  data: {
    total: number;
    page: number;
    limit: number;
    items: AdminConsumptionItem[];
    summary: AdminConsumptionSummary;
  };
};

export const ADMIN_CONSUMPTION_STATUS_LABEL: Record<
  AdminConsumptionStatus,
  string
> = {
  normal: "عادی",
  nearLimit: "نزدیک سقف",
  exhausted: "تکمیل شده",
};

export const ADMIN_CONSUMPTION_STATUS_COLOR: Record<
  AdminConsumptionStatus,
  IBadgeColor
> = {
  normal: "success",
  nearLimit: "warning",
  exhausted: "error",
};

export const ADMIN_CONSUMPTION_STATUS_OPTIONS: ComboOption[] = [
  { id: "normal", label: "عادی" },
  { id: "nearLimit", label: "نزدیک سقف" },
  { id: "exhausted", label: "تکمیل شده" },
];

export const ADMIN_CONSUMPTION_PLAN_TITLE: Record<
  AdminConsumptionPlanCode,
  string
> = {
  trial: "۱۵ روز آزمایشی",
  basic: "عادی",
  advanced: "پیشرفته",
  professional: "حرفه‌ای",
};

export const getAdminConsumptionStatus = (
  usedTokens: number,
  monthlyQuota: number,
): AdminConsumptionStatus => {
  if (monthlyQuota <= 0) return "normal";
  const ratio = usedTokens / monthlyQuota;
  if (ratio >= 1) return "exhausted";
  if (ratio >= 0.8) return "nearLimit";
  return "normal";
};

export const getAdminConsumptionStatusColor = (
  status: AdminConsumptionStatus | string,
): IBadgeColor =>
  ADMIN_CONSUMPTION_STATUS_COLOR[status as AdminConsumptionStatus] ?? "neutral";

export const formatAsciiNumber = (value: number) =>
  value.toLocaleString("en-US");

export const formatQuotaLabel = (quota: number) =>
  quota >= 1000 && quota % 1000 === 0
    ? `${quota / 1000}K`
    : formatAsciiNumber(quota);
