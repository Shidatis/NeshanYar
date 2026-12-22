import {
  ADMIN_CONSUMPTION_PLAN_TITLE,
  ADMIN_CONSUMPTION_STATUS_LABEL,
  getAdminConsumptionStatus,
  type AdminConsumptionItem,
  type AdminConsumptionPlanCode,
  type AdminConsumptionSummary,
} from "./consumption.types";

const PLAN_QUOTA: Record<AdminConsumptionPlanCode, number> = {
  professional: 100_000,
  advanced: 500_000,
  trial: 50_000,
  basic: 100_000,
};

const SEED_ROWS: Array<
  Pick<
    AdminConsumptionItem,
    "userName" | "workspaceName" | "planCode" | "usedTokens" | "lastRequestAt"
  >
> = [
  {
    userName: "تابلوسازی آریا (علی رضایی)",
    workspaceName: "تابلوارسا",
    planCode: "professional",
    usedTokens: 85_000,
    lastRequestAt: new Date(Date.now() - 10 * 60_000).toISOString(),
  },
  {
    userName: "نئون مدرن (مهدی کریمی)",
    workspaceName: "تابلوسازی نئون",
    planCode: "advanced",
    usedTokens: 142_000,
    lastRequestAt: new Date(Date.now() - 20 * 60_000).toISOString(),
  },
  {
    userName: "چاپ و تابلو سپهر (سارا احمدی)",
    workspaceName: "تابلوسازی سپهر",
    planCode: "trial",
    usedTokens: 50_000,
    lastRequestAt: "2026-10-31T08:30:00.000Z",
  },
  {
    userName: "گروه تبلیغاتی نوین (رضا حسینی)",
    workspaceName: "تابلوسازی نوین",
    planCode: "basic",
    usedTokens: 32_400,
    lastRequestAt: "2026-10-31T07:15:00.000Z",
  },
];

const EXTRA_USERS = [
  ["تابلوسازی رادین", "میزکار رادین"],
  ["چاپ آفتاب", "تابلوسازی آفتاب"],
  ["نئون پارس", "میزکار پارس"],
  ["تابلو الماس", "کارگاه الماس"],
  ["گروه دیدار", "تبلیغات دیدار"],
  ["تابلوسازان کویر", "میزکار کویر"],
] as const;

const PLAN_CYCLE: AdminConsumptionPlanCode[] = [
  "professional",
  "advanced",
  "trial",
  "basic",
];

const toItem = (
  index: number,
  row: (typeof SEED_ROWS)[number],
): AdminConsumptionItem => {
  const monthlyQuota = PLAN_QUOTA[row.planCode];
  const status = getAdminConsumptionStatus(row.usedTokens, monthlyQuota);

  return {
    id: `usage-${index + 1}`,
    userName: row.userName,
    workspaceName: row.workspaceName,
    planCode: row.planCode,
    planTitle: ADMIN_CONSUMPTION_PLAN_TITLE[row.planCode],
    usedTokens: row.usedTokens,
    monthlyQuota,
    lastRequestAt: row.lastRequestAt,
    status,
    statusLabel: ADMIN_CONSUMPTION_STATUS_LABEL[status],
  };
};

export const createAdminConsumptionMock = (): AdminConsumptionItem[] => {
  const items = SEED_ROWS.map((row, index) => toItem(index, row));

  for (let index = SEED_ROWS.length; index < 43; index += 1) {
    const [userName, workspaceName] = EXTRA_USERS[index % EXTRA_USERS.length];
    const planCode = PLAN_CYCLE[index % PLAN_CYCLE.length];
    const monthlyQuota = PLAN_QUOTA[planCode];
    const usedRatio = [0.32, 0.86, 1, 0.54, 0.91, 0.18][index % 6];
    const day = String(28 - (index % 20)).padStart(2, "0");

    items.push(
      toItem(index, {
        userName: `${userName} ${index + 1}`,
        workspaceName,
        planCode,
        usedTokens: Math.round(monthlyQuota * usedRatio),
        lastRequestAt: `2026-09-${day}T08:30:00.000Z`,
      }),
    );
  }

  return items;
};

export const ADMIN_CONSUMPTION_SUMMARY: AdminConsumptionSummary = {
  totalTokens: 12_450_800,
  tokenChangePercent: 12,
  activeAiUsers: 845,
  totalAccounts: 4_000,
  avgConsumption: 14_730,
  nearQuotaCount: 23,
};
