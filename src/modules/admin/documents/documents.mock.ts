import {
  ADMIN_DOCUMENT_STATUS_LABEL,
  type AdminDocumentItem,
  type AdminDocumentPlanCode,
  type AdminDocumentStatus,
  type AdminDocumentsSummary,
} from "./documents.types";

const PLAN_TITLE: Record<AdminDocumentPlanCode, string> = {
  free: "۱۵ روز رایگان",
  basic: "عادی",
  advanced: "پیشرفته",
  professional: "حرفه‌ای",
};

const SEED_ROWS: Array<
  Pick<
    AdminDocumentItem,
    | "userName"
    | "workspaceName"
    | "phone"
    | "planCode"
    | "submittedAt"
    | "status"
    | "calculationCount"
  >
> = [
  {
    userName: "تابلوسازی آریا",
    workspaceName: "تابلوارسا",
    phone: "09112345678",
    planCode: "professional",
    submittedAt: "2026-12-15T10:25:00.000Z",
    status: "pending",
    calculationCount: 3,
  },
  {
    userName: "نئون مدرن",
    workspaceName: "تابلوسازی نئون",
    phone: "09121234567",
    planCode: "advanced",
    submittedAt: "2026-12-14T09:10:00.000Z",
    status: "pending",
    calculationCount: 8,
  },
  {
    userName: "چاپ و تابلو سپهر",
    workspaceName: "تابلوسازی سپهر",
    phone: "09133445566",
    planCode: "free",
    submittedAt: "2026-12-13T16:40:00.000Z",
    status: "approved",
    calculationCount: 12,
  },
  {
    userName: "گروه تبلیغاتی نوین",
    workspaceName: "تابلوسازی نوین",
    phone: "09129876543",
    planCode: "basic",
    submittedAt: "2026-12-12T11:05:00.000Z",
    status: "rejected",
    calculationCount: 5,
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

const PLAN_CYCLE: AdminDocumentPlanCode[] = [
  "professional",
  "advanced",
  "free",
  "basic",
];

const STATUS_CYCLE: AdminDocumentStatus[] = [
  "pending",
  "pending",
  "approved",
  "rejected",
  "pending",
  "approved",
];

const toItem = (
  index: number,
  row: (typeof SEED_ROWS)[number],
): AdminDocumentItem => ({
  id: `doc-${index + 1}`,
  userName: row.userName,
  workspaceName: row.workspaceName,
  phone: row.phone,
  planCode: row.planCode,
  planTitle: PLAN_TITLE[row.planCode],
  submittedAt: row.submittedAt,
  status: row.status,
  statusLabel: ADMIN_DOCUMENT_STATUS_LABEL[row.status],
  calculationCount: row.calculationCount,
  fileName: "photoooo.jpg",
  fileSizeLabel: "320kb",
  fileUrl: null,
});

export const createAdminDocumentsMock = (): AdminDocumentItem[] => {
  const items = SEED_ROWS.map((row, index) => toItem(index, row));

  for (let index = SEED_ROWS.length; index < 43; index += 1) {
    const [userName, workspaceName] = EXTRA_USERS[index % EXTRA_USERS.length];
    const planCode = PLAN_CYCLE[index % PLAN_CYCLE.length];
    const status = STATUS_CYCLE[index % STATUS_CYCLE.length];
    const day = String(28 - (index % 20)).padStart(2, "0");

    items.push(
      toItem(index, {
        userName: `${userName} ${index + 1}`,
        workspaceName,
        phone: `0912${String(1000000 + index).slice(-7)}`,
        planCode,
        submittedAt: `2026-11-${day}T08:30:00.000Z`,
        status,
        calculationCount: (index % 9) + 1,
      }),
    );
  }

  return items;
};

export const summarizeAdminDocuments = (
  items: AdminDocumentItem[],
): AdminDocumentsSummary => ({
  totalCount: items.length,
  pendingCount: items.filter((item) => item.status === "pending").length,
  approvedCount: items.filter((item) => item.status === "approved").length,
  rejectedCount: items.filter((item) => item.status === "rejected").length,
});
