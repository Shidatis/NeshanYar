import type { ComboOption } from "st/components/Form/Combobox/Combobox";

export type AdminUserConsumptionPlanCode =
  | "free"
  | "basic"
  | "advanced"
  | "professional";

export type AdminUserConsumptionItem = {
  id: string;
  userName: string;
  workspaceName: string;
  planCode: AdminUserConsumptionPlanCode;
  planTitle: string;
  smsSent: number;
  designRequests: number;
  designActivityMinutes: number;
  documentsCount: number;
  priceCalculations: number;
  aiTokens: number;
  loanRequests: number;
  paidLoansCount: number;
  paidLoansAmount: number;
  lastActivityAt: string;
};

export type AdminUserConsumptionSummary = {
  smsSentAvg: number;
  designRequestsAvg: number;
  designActivityAvg: number;
  documentsAvg: number;
  priceCalculationsAvg: number;
  aiTokensAvg: number;
  loanRequestsAvg: number;
  paidLoansCountAvg: number;
  paidLoansAmountAvg: number;
};

export type AdminUserConsumptionListResponse = {
  data: {
    total: number;
    page: number;
    limit: number;
    items: AdminUserConsumptionItem[];
    summary: AdminUserConsumptionSummary;
  };
};

export const ADMIN_USER_CONSUMPTION_PLAN_TITLE: Record<
  AdminUserConsumptionPlanCode,
  string
> = {
  free: "۱۵ روز رایگان",
  basic: "عادی",
  advanced: "پیشرفته",
  professional: "حرفه‌ای",
};

export const ADMIN_USER_CONSUMPTION_PLAN_OPTIONS: ComboOption[] = [
  { id: "free", label: "۱۵ روز رایگان" },
  { id: "basic", label: "عادی" },
  { id: "advanced", label: "پیشرفته" },
  { id: "professional", label: "حرفه‌ای" },
];

export const formatAsciiNumber = (value: number) =>
  value.toLocaleString("en-US");
