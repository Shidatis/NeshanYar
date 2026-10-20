import { useApiQuery } from "st/hooks/useApi";

import type { SmdOptionsResponse } from "./Smd.types";
import { GetApi } from "st/constants/api";

type SmdOptionsParams = {
  qualityName?: string | null;
  brandName?: string | null;
};

export const useSmdOptions = (
  params: SmdOptionsParams = {},
  enabled = true
) => {
  const { brandName, qualityName } = params;

  return useApiQuery<SmdOptionsResponse>({
    queryKey: [
      GetApi.smdOptions.key,
      qualityName ?? null,
      brandName ?? null,
    ],
    url: GetApi.smdOptions.url,
    params: 
      params,
    queryOptions: {
      enabled,
    },
  });
};
