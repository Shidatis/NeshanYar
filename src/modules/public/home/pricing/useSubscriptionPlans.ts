"use client";

import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { mapPurchasablePlans } from "./mapSubscriptionPlans";
import type { SubscriptionPlansResponse } from "./subscriptionPlans.types";

export const useSubscriptionPlans = (enabled = true) => {
  const query = useApiQuery<SubscriptionPlansResponse>({
    url: GetApi.subscriptionPlans.url,
    queryKey: GetApi.subscriptionPlans.key,
    queryOptions: { enabled },
  });

  const plans = mapPurchasablePlans(query.data?.data.items);
  const durations = query.data?.data.durations ?? [];

  return {
    plans,
    durations,
    isLoading: query.isLoading,
    isError: query.isError,
  };
};
