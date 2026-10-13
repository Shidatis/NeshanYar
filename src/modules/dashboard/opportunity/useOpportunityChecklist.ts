"use client";

import { useQueryClient } from "@tanstack/react-query";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";

export const SALES_OP_CHECKLIST_MODULE = "sales_opportunity";

export const SALES_OP_CHECKLIST_KEY = GetApi.checklist.key(
  SALES_OP_CHECKLIST_MODULE,
);

export type ChecklistItemKey =
  | "platform_signup"
  | "first_sales_opportunity"
  | "excel_import"
  | "pipeline_tour";

/** Only these items can be marked done by the client; the rest are computed by the backend. */
const USER_COMPLETABLE_KEYS: readonly string[] = ["pipeline_tour"];

export type ChecklistItem = {
  key: ChecklistItemKey | string;
  title: string;
  done: boolean;
};

export type Checklist = {
  module: string;
  title: string;
  dismissed: boolean;
  completedCount: number;
  totalCount: number;
  items: ChecklistItem[];
};

type ChecklistResponse = { data: Checklist; meta?: unknown };

export type UpdateChecklistBody = {
  dismissed?: boolean;
  items?: { key: string; done: boolean }[];
};

const applyUpdate = (
  checklist: Checklist,
  { dismissed, items }: UpdateChecklistBody,
): Checklist => {
  const nextItems = items
    ? checklist.items.map((item) => {
        const patch = items.find((p) => p.key === item.key);
        return patch ? { ...item, done: patch.done } : item;
      })
    : checklist.items;

  return {
    ...checklist,
    dismissed: dismissed ?? checklist.dismissed,
    items: nextItems,
    completedCount: nextItems.filter((item) => item.done).length,
  };
};

export function useOpportunityChecklist() {
  const queryClient = useQueryClient();

  const { data } = useApiQuery<ChecklistResponse>({
    url: GetApi.checklist.url(SALES_OP_CHECKLIST_MODULE),
    queryKey: SALES_OP_CHECKLIST_KEY,
  });

  const checklist = data?.data;

  const update = useApiMutation<unknown, UpdateChecklistBody>({
    url: SendApi.checklist(SALES_OP_CHECKLIST_MODULE),
    method: "PATCH",
    hasSuccessToast: false,
    invalidateQueries: [SALES_OP_CHECKLIST_KEY],
    onError: () => {
      queryClient.invalidateQueries({ queryKey: SALES_OP_CHECKLIST_KEY });
    },
  });

  const patch = (body: UpdateChecklistBody) => {
    queryClient.setQueriesData<ChecklistResponse>(
      { queryKey: SALES_OP_CHECKLIST_KEY },
      (prev) => (prev?.data ? { ...prev, data: applyUpdate(prev.data, body) } : prev),
    );
    update.mutate(body);
  };

  const isDone = (key: string) =>
    Boolean(checklist?.items.find((item) => item.key === key)?.done);

  const markDone = (key: string) => {
    if (!USER_COMPLETABLE_KEYS.includes(key) || isDone(key)) return;
    patch({ items: [{ key, done: true }] });
  };

  return {
    checklist,
    isOpen: checklist ? !checklist.dismissed : false,
    isDismissed: checklist?.dismissed === true,
    isDone,
    markDone,
    isUserCompletable: (key: string) => USER_COMPLETABLE_KEYS.includes(key),
    openChecklist: () => patch({ dismissed: false }),
    closeChecklist: () => patch({ dismissed: true }),
  };
}
