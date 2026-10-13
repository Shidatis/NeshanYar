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
