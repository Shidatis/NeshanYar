"use client";

import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useDownloadFile } from "st/hooks/useDownloadFile";
import { useUserStore } from "st/store/user";
import {
  unwrapSalesOpDetail,
  unwrapSalesOpList,
  unwrapSalesOpDesignsByCustomer,
  unwrapSalesOpAction,
  unwrapSalesOpActionRelatedOptions,
  type CreateSalesOpActionBody,
  type SalesOpActionRelatedOptionsResponse,
  type SalesOpActionRelatedType,
  type SalesOpActionResponse,
  type SalesOpStage,
  type SalesOpDetailResponse,
  type SalesOpFilterParam,
  type SalesOpListResponse,
  type SalesOpDesignsByCustomerResponse,
} from "./opportunity.types";
import { SALES_OP_CHECKLIST_KEY } from "./useOpportunityChecklist";
import { Key } from "react-stately";

type SalesOpListParams = {
  search?: string;
  filter?: SalesOpFilterParam;
  customerId?: string;
};

type SalesOpListOptions = {
  enabled?: boolean;
};

const SALES_OP_MUTATION_INVALIDATE_KEYS = [
  GetApi.salesOp.key,
  GetApi.salesOpSummary.key,
  GetApi.salesOpLost.key,
  GetApi.customers.key,
];

const SALES_OP_DETAIL_IDLE_KEY = ["sales-opportunity-detail"];

const toListQueryParams = ({
  search,
  filter,
  customerId,
}: SalesOpListParams) => ({
  search: search || undefined,
  filter: filter && filter !== "all" ? filter : undefined,
  customerId: customerId || undefined,
});

export function useSalesOpportunities(
  params: SalesOpListParams = {},
  { enabled = true }: SalesOpListOptions = {},
) {
  const query = useApiQuery<SalesOpListResponse>({
    url: GetApi.salesOp.url,
    queryKey: GetApi.salesOp.key,
    params: toListQueryParams(params),
    queryOptions: { placeholderData: keepPreviousData, enabled },
  });

  return { ...query, list: unwrapSalesOpList(query.data) };
}

export function useSalesOpportunityDetail(id?: string) {
  const query = useApiQuery<SalesOpDetailResponse>({
    url: id ? GetApi.salesOpDetail.url(id) : "",
    queryKey: id ? GetApi.salesOpDetail.key(id) : SALES_OP_DETAIL_IDLE_KEY,
    queryOptions: { enabled: Boolean(id) },
  });

  return { ...query, detail: unwrapSalesOpDetail(query.data) };
}

function useRefetchSalesOpListOnError() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({
      queryKey: GetApi.salesOp.key,
      exact: false,
    });
  };
}

export type ChangeSalesOpStageBody = {
  stage: SalesOpStage;
};

export function useChangeSalesOpStage() {
  const refetchListOnError = useRefetchSalesOpListOnError();

  return useApiMutation<unknown, ChangeSalesOpStageBody>({
    url: SendApi.changeStageSalesOp(""),
    method: "PATCH",
    invalidateQueries: SALES_OP_MUTATION_INVALIDATE_KEYS,
    successMessage: "وضعیت فرصت فروش به‌روزرسانی شد",
    onError: refetchListOnError,
  });
}

export type ChangeSalesOpOwnerBody = {
  ownerUserId: string;
};

export function useChangeSalesOpOwner() {
  return useApiMutation<unknown, ChangeSalesOpOwnerBody>({
    url: SendApi.changeOwnerSalesOp(""),
    successMessage: "مسئول پرونده تغییر کرد",
    method: "PATCH",
    invalidateQueries: SALES_OP_MUTATION_INVALIDATE_KEYS,
  });
}

export function useMarkLostSalesOp() {
  const refetchListOnError = useRefetchSalesOpListOnError();

  return useApiMutation<unknown, undefined>({
    url: SendApi.markLostSalesOp(""),
    method: "POST",
    invalidateQueries: SALES_OP_MUTATION_INVALIDATE_KEYS,
    successMessage: "فرصت فروش به از دست‌رفته منتقل شد",
    onError: refetchListOnError,
  });
}

export function useRestoreSalesOp() {
  const refetchListOnError = useRefetchSalesOpListOnError();

  return useApiMutation<unknown, undefined>({
    url: SendApi.restoreSalesOp(""),
    method: "POST",
    invalidateQueries: SALES_OP_MUTATION_INVALIDATE_KEYS,
    successMessage: "فرصت فروش بازگردانی شد",
    onError: refetchListOnError,
  });
}

export function useDeleteLostSalesOp() {
  const refetchListOnError = useRefetchSalesOpListOnError();

  return useApiMutation<unknown, undefined>({
    url: SendApi.deleteLostSalesOp(""),
    method: "DELETE",
    invalidateQueries: SALES_OP_MUTATION_INVALIDATE_KEYS,
    successMessage: "فرصت از دست‌رفته حذف شد",
    onError: refetchListOnError,
  });
}

export type EditSalesOpBody = {
  title: string;
  approximateValueToman: number | null;
  customerId: Key;
  ownerUserId: string;
  description: string | null;
  stage: SalesOpStage | string;
  customerPhone: string | null;
  customerType: string | null;
};

export function useEditSalesOp(
  id?: string,
  options?: { onSuccess?: () => void },
) {
  return useApiMutation<unknown, EditSalesOpBody>({
    url: id ? SendApi.editSalesOp(id) : "",
    method: "PATCH",
    invalidateQueries: id
      ? [
          GetApi.salesOp.key,
          GetApi.salesOpSummary.key,
          GetApi.salesOpDetail.key(id),
          GetApi.salesOpLost.key,
          GetApi.customers.key,
        ]
      : SALES_OP_MUTATION_INVALIDATE_KEYS,
    successMessage: "اطلاعات فرصت فروش به‌روزرسانی شد",
    onSuccess: options?.onSuccess,
  });
}

export type DesignSalesOpBody = {
  title: string;
  designDate: string;
  svgUrl: string;
};

export function useDesignSalesOp(
  id?: string,
  options?: { onSuccess?: () => void },
) {
  return useApiMutation<unknown, DesignSalesOpBody>({
    url: id ? SendApi.designSalesOp(id) : "",
    method: "POST",
    invalidateQueries: id
      ? [
          GetApi.salesOpDetail.key(id),
          GetApi.salesOpDetailDesign.key(id),
          GetApi.salesOp.key,
          GetApi.salesOpSummary.key,
        ]
      : SALES_OP_MUTATION_INVALIDATE_KEYS,
    successMessage: "نسخه طراحی با موفقیت بارگذاری شد",
    onSuccess: options?.onSuccess,
  });
}

const isCustomerActionsKey = (queryKey: readonly unknown[]) =>
  typeof queryKey[0] === "string" &&
  /^\/customers\/[^/]+\/actions$/.test(queryKey[0]);

function useInvalidateCustomerActions() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({
      predicate: ({ queryKey }) => isCustomerActionsKey(queryKey),
    });
  };
}

export function useCreateSalesOpAction(
  id?: string,
  options?: { onSuccess?: () => void },
) {
  const invalidateCustomerActions = useInvalidateCustomerActions();

  return useApiMutation<unknown, CreateSalesOpActionBody>({
    url: id ? SendApi.salesOpActions(id) : "",
    method: "POST",
    invalidateQueries: id
      ? [GetApi.salesOpActions.key(id), GetApi.dashboard.key]
      : [],
    successMessage: "اقدام با موفقیت ثبت شد",
    onSuccess: () => {
      invalidateCustomerActions();
      options?.onSuccess?.();
    },
  });
}

export function useSalesOpActionRelatedOptions(
  id?: string,
  type?: SalesOpActionRelatedType,
) {
  const query = useApiQuery<SalesOpActionRelatedOptionsResponse>({
    url: id ? GetApi.salesOpActionRelatedOptions.url(id) : "",
    queryKey: id
      ? GetApi.salesOpActionRelatedOptions.key(id)
      : ["sales-op-action-related-options"],
    params: { type },
    queryOptions: { enabled: Boolean(id && type) },
  });

  return {
    ...query,
    options: unwrapSalesOpActionRelatedOptions(query.data),
  };
}

export function useSalesOpAction(id?: string, actionId?: string) {
  const query = useApiQuery<SalesOpActionResponse>({
    url: id && actionId ? GetApi.salesOpAction.url(id, actionId) : "",
    queryKey:
      id && actionId
        ? GetApi.salesOpAction.key(id, actionId)
        : ["sales-op-action"],
    queryOptions: { enabled: Boolean(id && actionId) },
  });

  return { ...query, action: unwrapSalesOpAction(query.data) };
}

export function useDeleteSalesOpAction(
  id?: string,
  options?: { onSuccess?: () => void },
) {
  const invalidateCustomerActions = useInvalidateCustomerActions();

  return useApiMutation<unknown, undefined>({
    url: "",
    method: "DELETE",
    invalidateQueries: id
      ? [GetApi.salesOpActions.key(id), GetApi.dashboard.key]
      : [],
    successMessage: "اقدام حذف شد",
    onSuccess: () => {
      invalidateCustomerActions();
      options?.onSuccess?.();
    },
  });
}

export type SalesOpActionResult =
  "customer_answered" | "no_response" | "cancelled";

export type SalesOpActionNextStep =
  | "send_final_proforma"
  | "wait_for_customer"
  | "convert_to_project"
  | "close_opportunity"
  | "custom"
  /** فلو طراحی / پیش‌فاکتور / وام / مذاکره — بک‌اند هنوز نهایی نشده */
  | "design_approved"
  | "design_revision_requested"
  | "design_rejected"
  | "proforma_approved"
  | "proforma_terms_change_requested"
  | "proforma_rejected"
  | "loan_documents_received"
  | "loan_awaiting_documents"
  | "negotiation_agreed"
  | "negotiation_renegotiate"
  | "negotiation_new_proposal"
  | "negotiation_disagreed";

export type RecordActionResultBody = {
  result: SalesOpActionResult;
  nextStep?: SalesOpActionNextStep;
  note?: string;
  dueAt?: string;
  proformaId?: string;
  phone?: string;
  responsibleUserId?: string;
  fileUrl?: string;
  reminderMinutes?: number;
  needsFollowUp?: boolean;
  /** دلیل عدم توافق (مذاکره با مشتری) */
  disagreementReason?: string;
};

const OPPORTUNITY_CHANGING_STEPS: readonly SalesOpActionNextStep[] = [
  "convert_to_project",
  "close_opportunity",
];

export function useRecordSalesOpActionResult(
  id?: string,
  actionId?: string,
  options?: { onSuccess?: (body: RecordActionResultBody) => void },
) {
  const queryClient = useQueryClient();
  const invalidateCustomerActions = useInvalidateCustomerActions();

  return useApiMutation<unknown, RecordActionResultBody>({
    url: id && actionId ? SendApi.salesOpActionResults(id, actionId) : "",
    method: "POST",
    invalidateQueries:
      id && actionId
        ? [
            GetApi.salesOpActions.key(id),
            GetApi.salesOpAction.key(id, actionId),
            GetApi.dashboard.key,
          ]
        : [],
    hasSuccessToast: false,
    onSuccess: (_, body) => {
      invalidateCustomerActions();
      if (
        id &&
        (body.responsibleUserId ||
          (body.nextStep && OPPORTUNITY_CHANGING_STEPS.includes(body.nextStep)))
      ) {
        [
          ...SALES_OP_MUTATION_INVALIDATE_KEYS,
          GetApi.salesOpDetail.key(id),
        ].forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
      }
      options?.onSuccess?.(body);
    },
  });
}

export function useDeleteSalesOpDesign(options?: { onSuccess?: () => void }) {
  return useApiMutation<unknown, undefined>({
    url: "",
    method: "DELETE",
    invalidateQueries: [
      GetApi.salesOp.key,
      ["/sales-opportunities/designs-by-customer"],
    ],
    successMessage: "نسخه طراحی حذف شد",
    onSuccess: options?.onSuccess,
  });
}

export function useSalesOpportunityDesignsByCustomer(
  customerId?: string,
  options?: { enabled?: boolean },
) {
  const query = useApiQuery<SalesOpDesignsByCustomerResponse>({
    url: customerId ? GetApi.salesOpDesignsByCustomer.url(customerId) : "",
    queryKey: customerId
      ? GetApi.salesOpDesignsByCustomer.key(customerId)
      : ["sales-op-designs-by-customer"],
    queryOptions: {
      enabled: Boolean(customerId) && options?.enabled !== false,
    },
  });

  const designs = unwrapSalesOpDesignsByCustomer(query.data);
  return { ...query, designs };
}

export type ImportSalesOpBody = {
  fileUrl: string;
};

export function useImportSalesOp({
  onSuccess,
}: { onSuccess?: () => void } = {}) {
  return useApiMutation<unknown, ImportSalesOpBody>({
    url: SendApi.salesOpImport,
    method: "POST",
    invalidateQueries: [
      ...SALES_OP_MUTATION_INVALIDATE_KEYS,
      SALES_OP_CHECKLIST_KEY,
    ],
    successMessage: "فرصت‌های فروش با موفقیت بارگذاری شدند",
    onSuccess: () => {
      useUserStore.getState().markProgress("hasSalesOpportunity");
      onSuccess?.();
    },
  });
}

export function useDownloadSalesOpImportTemplate() {
  return useDownloadFile(GetApi.salesOpImportTemplate.url, "قالب-فرصت-فروش");
}
