"use client";

import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import {
  canOperatePlanFeature,
  getPlanLockReason,
  type PlanFeatureKey,
} from "./planAccess";
import type { CurrentSubscriptionResponse } from "./subscription.types";

export const usePlanAccess = () => {
  const { data, isSuccess } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.subscriptionCurrent.url,
    queryKey: GetApi.subscriptionCurrent.key,
    hasToast: false,
  });

  const subscription = data?.data;
  const isReady = isSuccess;

  const canOperate = (feature: PlanFeatureKey) =>
    canOperatePlanFeature({
      subscription,
      isReady,
      feature,
    });

  const getLockReason = (feature: PlanFeatureKey) =>
    getPlanLockReason({
      subscription,
      isReady,
      feature,
    });

  return { canOperate, getLockReason, isReady, subscription };
};
