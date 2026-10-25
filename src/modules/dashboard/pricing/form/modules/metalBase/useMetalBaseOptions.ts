import { useApiQuery } from "st/hooks/useApi";

import type { MetalBaseOptionsResponse } from "./MetalBase.types";
import { GetApi } from "st/constants/api";

export const useMetalBaseOptions = (category: string) => {
  return useApiQuery<MetalBaseOptionsResponse>({
    url: GetApi.metalBaseOptions.url,
    queryKey: GetApi.metalBaseOptions.key,
    params: {category:category},
  });
};
