
import { useApiQuery } from "st/hooks/useApi";
import { GetApi } from "st/constants/api";

import type { MetalBaseOptionsResponse } from "./MetalBase.types";

type MetalBaseOptionsParams = {
  category: string;
  doughyBrandName?: string | null;
  enabled: boolean;
};

export const useMetalBaseOptions = ({
  category,
  doughyBrandName,
  enabled,
}: MetalBaseOptionsParams) => {
  return useApiQuery<MetalBaseOptionsResponse>({
    url: GetApi.metalBaseOptions.url,

    queryKey: [
      ...GetApi.metalBaseOptions.key,
      category,
      doughyBrandName ?? null,
    ],

    params: {
      category,
      doughyBrandName: doughyBrandName ?? undefined,
    },

    queryOptions: {
      enabled: enabled,
    },
  });
};
