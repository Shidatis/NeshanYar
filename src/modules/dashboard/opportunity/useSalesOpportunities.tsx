"use client";

import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import {
  unwrapSalesOpList,
  type ChangeableSalesOpStage,
  type SalesOpFilterParam,
  type SalesOpListResponse,
} from "./opportunity.types";

type Params = {
  search?: string;
  filter?: SalesOpFilterParam;
};

export function useSalesOpportunities({ search, filter }: Params = {}) {
  const query = useApiQuery<SalesOpListResponse>({
    url: GetApi.salesOp.url,
    queryKey: GetApi.salesOp.key,
    params: {
      search: search || undefined,
      filter: filter && filter !== "all" ? filter : undefined,
    },
    queryOptions: { placeholderData: keepPreviousData },
  });

  return { ...query, list: unwrapSalesOpList(query.data) };
}

export type ChangeSalesOpStageBody = {
  stage: ChangeableSalesOpStage;
};

export function useChangeSalesOpStage() {
  const queryClient = useQueryClient();

  return useApiMutation<unknown, ChangeSalesOpStageBody>({
    url: SendApi.changeStageSalesOp(""),
    method: "PATCH",
    invalidateQueries: [GetApi.salesOp.key, GetApi.salesOpSummary.key],
    successMessage: "وضعیت فرصت فروش به‌روزرسانی شد",
    onError: () => {
      // Undo optimistic board moves by refetching list
      queryClient.invalidateQueries({
        queryKey: GetApi.salesOp.key,
        exact: false,
      });
    },
  });
}

export function useMarkLostSalesOp() {
  const queryClient = useQueryClient();

  return useApiMutation<unknown, undefined>({
    url: SendApi.markLostSalesOp(""),
    method: "POST",
    invalidateQueries: [GetApi.salesOp.key, GetApi.salesOpSummary.key],
    successMessage: "فرصت فروش به از دست‌رفته منتقل شد",
    onError: () => {
      // Undo optimistic board remove by refetching list
      queryClient.invalidateQueries({
        queryKey: GetApi.salesOp.key,
        exact: false,
      });
    },
  });
}
