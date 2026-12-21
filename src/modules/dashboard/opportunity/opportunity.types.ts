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
  lastFollowUpAt: string;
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
  salesOpportunityId?: string;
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

export type SalesOpActionType =
  | "designs"
  | "proformas"
  | "conversations"
  | "loan"
  | "customer_negotiation";

export type ActionAttachment = {
  id?: string;
  entryId?: string | null;
  key: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
};

export type SalesOpNote = {
  id: string;
  type?: "note" | "file";
  content?: string | null;
  fileName?: string | null;
  attachment?: ActionAttachment | null;
  isPinned: boolean;
  authorUserId: string;
  authorName?: string | null;
  createdAt: string;
  updatedAt: string;
};

/** One recorded follow-up of an action (GET /sales-opportunities/{id}/actions/{actionId} -> entries). */
export type SalesOpActionEntry = {
  id: string;
  note: string | null;
  createdByUserId: string | null;
  createdByName: string | null;
  /** ISO date-time */
  createdAt: string;
  result: string | null;
  resultLabel: string | null;
  nextStep: string | null;
  nextStepLabel: string | null;
  customNextStep: string | null;
  proformaId: string | null;
  outcome: string | null;
  outcomeLabel: string | null;
  outcomeText: string | null;
  attachments?: ActionAttachment[] | null;
};

export type SalesOpAction = {
  id: string;
  title: string;
  type: SalesOpActionType;
  typeLabel?: string | null;
  relatedId?: string | null;
  relatedTitle?: string | null;
  relatedPaymentTerm?: string | null;
  dueAt?: string | null;
  reminderMinutes: number;
  note?: string | null;
  responsibleUserId?: string | null;
  responsibleName?: string | null;
  salesOpportunityId?: string | null;
  salesOpportunityTitle?: string | null;
  createdAt?: string;
  attachments?: ActionAttachment[] | null;
  /** Completed follow-ups recorded for this action */
  entries?: SalesOpActionEntry[] | null;
};

export type SalesOpActionsResponse =
  SalesOpAction[] | { data?: SalesOpAction[] | { items?: SalesOpAction[] } };

export const unwrapSalesOpActions = (
  response?: SalesOpActionsResponse,
): SalesOpAction[] => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  const data = response.data;
  if (Array.isArray(data)) return data;
  return data?.items ?? [];
};

export type SalesOpActionResponse = SalesOpAction | { data?: SalesOpAction };

export const unwrapSalesOpAction = (
  response?: SalesOpActionResponse,
): SalesOpAction | undefined => {
  if (!response) return undefined;
  return "id" in response ? response : response.data;
};

export type SalesOpActionRelatedType = Extract<
  SalesOpActionType,
  "designs" | "proformas"
>;

export const isSalesOpActionRelatedType = (
  type?: SalesOpActionType | null,
): type is SalesOpActionRelatedType =>
  type === "designs" || type === "proformas";

export type SalesOpActionRelatedOption = {
  id: string;
  title?: string | null;
  numberLabel?: string | null;
  label?: string | null;
  name?: string | null;
  code?: string | null;
};

export type SalesOpActionRelatedOptionsResponse =
  | SalesOpActionRelatedOption[]
  | {
      data?:
        SalesOpActionRelatedOption[] | { items?: SalesOpActionRelatedOption[] };
    };

export const unwrapSalesOpActionRelatedOptions = (
  response?: SalesOpActionRelatedOptionsResponse,
): { id: string; label: string }[] => {
  if (!response) return [];
  const data = Array.isArray(response) ? response : response.data;
  const items = Array.isArray(data) ? data : (data?.items ?? []);
  return items.map((item) => ({
    id: item.id,
    label: item.numberLabel || item.title || item.name || item.code || item.id,
  }));
};

export type CreateSalesOpActionBody = {
  title: string;
  type: SalesOpActionType;
  relatedId?: string;
  dueAt?: string;
  note?: string;
  responsibleUserId?: string;
  reminderMinutes?: number;
  needsFollowUp?: boolean;
  attachments?: ActionAttachment[];
};

/** نتیجه صفحه اول مدال پیگیری */
export type SalesOpActionResult =
  | "customer_answered"
  | "no_response"
  | "cancelled"
  | "new_conversation";

/**
 * outcome صفحه بعد از result — هم‌تراز قرارداد بک‌اند
 * (send_final_proforma / convert_to_project فعلاً برای فلو قدیمی UI مانده‌اند)
 */
export type SalesOpActionOutcome =
  | "awaiting_response"
  | "custom"
  | "close_opportunity"
  | "design_approved"
  | "design_revision_requested"
  | "design_rejected"
  | "proforma_approved"
  | "proforma_change_requested"
  | "proforma_rejected"
  | "documents_submitted"
  | "awaiting_documents"
  | "agreement_reached"
  | "needs_renegotiation"
  | "request_new_proposal"
  | "disagreement"
  | "needs_re_follow_up"
  | "send_final_proforma"
  | "convert_to_project";

export type RecordActionResultBody = {
  result: SalesOpActionResult;
  outcome?: SalesOpActionOutcome;
  disagreementReason?: string;
  responsibleUserId?: string;
  note?: string;
  /** متن نتیجه دلخواه */
  customText?: string;
  scheduleNextFollowUp?: boolean;
  dueAt?: string;
  attachments?: ActionAttachment[];
};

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
      allDesigns.push(
        ...opportunity.designs.map((design) => ({
          ...design,
          salesOpportunityId: opportunity.id,
        })),
      );
    });
  });

  return allDesigns;
};
