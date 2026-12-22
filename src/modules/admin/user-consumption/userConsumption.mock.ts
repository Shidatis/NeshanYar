import {
  ADMIN_USER_CONSUMPTION_PLAN_TITLE,
  type AdminUserConsumptionItem,
  type AdminUserConsumptionPlanCode,
  type AdminUserConsumptionSummary,
} from "./userConsumption.types";

const SEED_ROWS: Array<
  Omit<AdminUserConsumptionItem, "id" | "planTitle">
> = [
  {
    userName: "تابلوسازی آریا",
    workspaceName: "تابلوارسا",
    planCode: "professional",
    smsSent: 460,
    designRequests: 18,
    designActivityMinutes: 250,
    documentsCount: 125,
    priceCalculations: 12,
    aiTokens: 46_000,
    loanRequests: 1,
    paidLoansCount: 0,
    paidLoansAmount: 0,
    lastActivityAt: "2026-12-22T10:25:00.000Z",
  },
  {
    userName: "نئون مدرن",
    workspaceName: "تابلوسازی نئون",
    planCode: "advanced",
    smsSent: 160,
    designRequests: 9,
    designActivityMinutes: 120,
    documentsCount: 800,
    priceCalculations: 90,
    aiTokens: 17_000,
    loanRequests: 2,
    paidLoansCount: 1,
    paidLoansAmount: 100_000_000,
    lastActivityAt: "2026-12-21T09:10:00.000Z",
  },
  {
    userName: "چاپ و تابلو سپهر",
    workspaceName: "تابلوسازی سپهر",
    planCode: "free",
    smsSent: 320,
    designRequests: 23,
    designActivityMinutes: 90,
    documentsCount: 45,
    priceCalculations: 76,
    aiTokens: 32_400,
    loanRequests: 1,
    paidLoansCount: 1,
    paidLoansAmount: 50_000_000,
    lastActivityAt: "2026-12-20T16:40:00.000Z",
  },
  {
    userName: "گروه تبلیغاتی نوین",
    workspaceName: "تابلوسازی نوین",
    planCode: "basic",
    smsSent: 9,
    designRequests: 12,
    designActivityMinutes: 50,
    documentsCount: 228,
    priceCalculations: 420,
    aiTokens: 5_000,
    loanRequests: 0,
    paidLoansCount: 0,
    paidLoansAmount: 0,
    lastActivityAt: "2026-12-19T11:05:00.000Z",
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

const PLAN_CYCLE: AdminUserConsumptionPlanCode[] = [
  "professional",
  "advanced",
  "free",
  "basic",
];

const toItem = (
  index: number,
  row: Omit<AdminUserConsumptionItem, "id" | "planTitle">,
): AdminUserConsumptionItem => ({
  id: `usage-${index + 1}`,
  ...row,
  planTitle: ADMIN_USER_CONSUMPTION_PLAN_TITLE[row.planCode],
});

export const createAdminUserConsumptionMock = (): AdminUserConsumptionItem[] => {
  const items = SEED_ROWS.map((row, index) => toItem(index, row));

  for (let index = SEED_ROWS.length; index < 43; index += 1) {
    const [userName, workspaceName] = EXTRA_USERS[index % EXTRA_USERS.length];
    const planCode = PLAN_CYCLE[index % PLAN_CYCLE.length];
    const day = String(18 - (index % 15)).padStart(2, "0");
    const paidLoansCount = index % 5 === 0 ? 1 : 0;

    items.push(
      toItem(index, {
        userName: `${userName} ${index + 1}`,
        workspaceName,
        planCode,
        smsSent: 20 + ((index * 17) % 400),
        designRequests: 2 + (index % 20),
        designActivityMinutes: 30 + ((index * 11) % 220),
        documentsCount: 10 + ((index * 13) % 300),
        priceCalculations: 4 + ((index * 7) % 80),
        aiTokens: 1_000 + ((index * 900) % 40_000),
        loanRequests: index % 4,
        paidLoansCount,
        paidLoansAmount: paidLoansCount ? 20_000_000 + index * 1_000_000 : 0,
        lastActivityAt: `2026-12-${day}T08:30:00.000Z`,
      }),
    );
  }

  return items;
};

export const ADMIN_USER_CONSUMPTION_SUMMARY: AdminUserConsumptionSummary = {
  smsSentAvg: 300,
  designRequestsAvg: 120,
  designActivityAvg: 50,
  documentsAvg: 23,
  priceCalculationsAvg: 23,
  aiTokensAvg: 300,
  loanRequestsAvg: 120,
  paidLoansCountAvg: 50,
  paidLoansAmountAvg: 23,
};
