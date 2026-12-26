"use client";

import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { canAccessReportAssistant } from "./planAccess";
import type { CurrentSubscriptionResponse } from "./subscription.types";

export const useReportAssistantAccess = () => {
  const { data, isSuccess } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.subscriptionCurrent.url,
    queryKey: GetApi.subscriptionCurrent.key,
    hasToast: false,
  });

  const subscription = data?.data;
  const isReady = isSuccess;
  const canAccess = isReady && canAccessReportAssistant(subscription);

  return { canAccess, isReady, subscription };
};
