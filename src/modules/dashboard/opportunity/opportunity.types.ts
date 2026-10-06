/** مدل پاسخ لیست فرصت‌های فروش — GET /sales-opportunities */

export type SalesOpStage =
  | "awareness"
  | "evaluation"
  | "decision"
  | "bonding"
  | "feedback"
  | "advocacy";

/** Stages accepted by PATCH /sales-opportunities/{id}/stage */
export type ChangeableSalesOpStage =
  | "awareness"
  | "evaluation"
  | "decision";


export type SalesOpSummary = {
  activeCount: number;
  pipelineValueToman: number;
  needsFollowUpCount: number;
  readyToConvertCount: number;
};

/** کلیدهای شمارنده در پاسخ API (camelCase) */
export type SalesOpFilterCounts = {
  all: number;
  new: number;
  needsFollowUp: number;
  followUpRelated: number;
};

/** مقادیر query param فیلتر — مطابق Swagger (snake_case) */
export type SalesOpFilterParam =
  | "all"
  | "new"
  | "needs_follow_up"
  | "follow_up_related";

/** نگاشت پارامتر فیلتر → کلید شمارنده در پاسخ */
export const SALES_OP_FILTER_COUNT_KEY: Record<
  SalesOpFilterParam,
  keyof SalesOpFilterCounts
> = {
  all: "all",
  new: "new",
  needs_follow_up: "needsFollowUp",
  follow_up_related: "followUpRelated",
};

/** @deprecated alias — از SalesOpFilterParam استفاده کنید */
export type SalesOpFilterKey = SalesOpFilterParam;

export type SalesOpListItem = {
  id: string;
  title: string;
  approximateValueToman: number | null;
  customerName: string | null;
  customerPhone: string | null;
  ownerName: string | null;
  nextAction: string | null;
  stage: SalesOpStage | string;
  createdAt: string;
};

export type SalesOpColumn = {
  stage: SalesOpStage | string;
  label: string;
  count: number;
  items: SalesOpListItem[];
};

export type SalesOpListData = {
  summary: SalesOpSummary;
  filterCounts: SalesOpFilterCounts;
  followUpHours: number;
  columns: SalesOpColumn[];
};

export type SalesOpListResponse = SalesOpListData | { data: SalesOpListData };

const isListData = (value: SalesOpListResponse): value is SalesOpListData =>
  "columns" in value || "summary" in value;

export const unwrapSalesOpList = (
  response?: SalesOpListResponse,
): SalesOpListData | undefined =>
  response ? (isListData(response) ? response : response.data) : undefined;

export const countSalesOpItems = (columns?: SalesOpColumn[]) =>
  (columns ?? []).reduce(
    (total, column) => total + (column.count ?? column.items?.length ?? 0),
    0,
  );