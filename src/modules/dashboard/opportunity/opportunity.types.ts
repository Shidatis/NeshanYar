export type SalesOpStage = "awareness" | "evaluation" | "decision";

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

export type SalesOpFilterParam =
  "all" | "new" | "needs_follow_up" | "follow_up_related";

export const SALES_OP_FILTER_COUNT_KEY: Record<
  SalesOpFilterParam,
  keyof SalesOpFilterCounts
> = {
  all: "all",
  new: "new",
  needs_follow_up: "needsFollowUp",
  follow_up_related: "followUpRelated",
};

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

const isSalesOpListData = (
  response: SalesOpListResponse,
): response is SalesOpListData =>
  "columns" in response || "summary" in response;

export const unwrapSalesOpList = (
  response?: SalesOpListResponse,
): SalesOpListData | undefined => {
  if (!response) return undefined;
  return isSalesOpListData(response) ? response : response.data;
};

const countColumnItems = (column: SalesOpColumn) =>
  column.count ?? column.items?.length ?? 0;

export const countSalesOpItems = (columns?: SalesOpColumn[]) =>
  (columns ?? []).reduce(
    (total, column) => total + countColumnItems(column),
    0,
  );

export type SalesOpStatus = "active" | "lost" | "won" | string;

export type SalesOpJourneyStep = {
  stage: SalesOpStage | string;
  label: string;
  description: string;
  reached: boolean;
  current: boolean;
};

export type SalesOpDesign = {
  id: string;
  title: string;
  designDate: string | null;
  svgUrl: string | null;
  createdAt: string;
};

export type SalesOpDetail = {
  id: string;
  title: string;
  approximateValueToman: number | null;
  description: string | null;
  stage: SalesOpStage | string;
  status: SalesOpStatus;
  createdAt: string;
  customerId: string | null;
  customerName: string | null;
  customerType: string | null;
  customerPhone: string | null;
  ownerUserId: string;
  ownerName: string;
  ownerRole: string | null;
  lastInteractionAt: string | null;
  lastInteractionNote: string | null;
  nextAction: string | null;
  journey: SalesOpJourneyStep[];
  designs: SalesOpDesign[];
};

export type SalesOpDetailResponse = SalesOpDetail | { data: SalesOpDetail };

const hasWrappedDetail = (
  response: SalesOpDetailResponse,
): response is { data: SalesOpDetail } =>
  "data" in response &&
  Boolean(response.data) &&
  typeof response.data === "object" &&
  "id" in response.data;

const isBareDetail = (
  response: SalesOpDetailResponse,
): response is SalesOpDetail =>
  "id" in response && "title" in response && "stage" in response;

export const unwrapSalesOpDetail = (
  response?: SalesOpDetailResponse,
): SalesOpDetail | undefined => {
  if (!response) return undefined;
  if (hasWrappedDetail(response)) return response.data;
  if (isBareDetail(response)) return response;
  return undefined;
};

export type SalesOpLostItem = {
  id: string;
  title: string;
  approximateValueToman: number | null;
  customerName: string | null;
  customerPhone: string | null;
  ownerName: string | null;
  lastStage: string | null;
  lastStageLabel: string | null;
  createdAt: string;
};

export type SalesOpLostListPayload = {
  items: SalesOpLostItem[];
  total: number;
  page?: number;
  limit?: number;
};

export type SalesOpLostListResponse = {
  data: SalesOpLostListPayload;
};

export const unwrapSalesOpLostList = (
  response?: SalesOpLostListResponse,
): SalesOpLostItem[] => response?.data?.items ?? [];

// Types برای API /sales-opportunities/designs-by-customer
export type SalesOpDesignsByCustomerOpportunity = {
  id: string;
  title: string;
  designCount: number;
  designs: SalesOpDesign[];
};

export type SalesOpDesignsByCustomerItem = {
  customerId: string;
  customerName: string;
  opportunities: SalesOpDesignsByCustomerOpportunity[];
};

export type SalesOpDesignsByCustomerPayload = {
  items: SalesOpDesignsByCustomerItem[];
};

export type SalesOpDesignsByCustomerResponse = {
  data: SalesOpDesignsByCustomerPayload;
  meta?: Record<string, unknown>;
};

export const unwrapSalesOpDesignsByCustomer = (
  response?: SalesOpDesignsByCustomerResponse,
): SalesOpDesign[] => {
  if (!response?.data?.items) return [];
  
  const allDesigns: SalesOpDesign[] = [];
  response.data.items.forEach((customerItem) => {
    customerItem.opportunities.forEach((opportunity) => {
      allDesigns.push(...opportunity.designs);
    });
  });
  
  return allDesigns;
};
