"use client";

import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import type { DashboardResponse } from "./dashboard.types";

export function useDashboard() {
  const query = useApiQuery<DashboardResponse>({
    url: GetApi.dashboard.url,
    queryKey: GetApi.dashboard.key,
  });

  return {
    ...query,
    todayTasks: query.data?.data.todayTasks ?? [],
    kpis: query.data?.data.kpis,
  };
}
