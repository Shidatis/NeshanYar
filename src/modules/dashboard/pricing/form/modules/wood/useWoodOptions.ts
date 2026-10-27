
import { useApiQuery } from "st/hooks/useApi";
import { GetApi } from "st/constants/api";

import type { WoodOptionsResponse } from "./Wood.types";

export const useWoodOptions = (category: string) => {
  return useApiQuery<WoodOptionsResponse>({
    url: GetApi.woodOptions.url,
    queryKey: GetApi.woodOptions.key,
    params: {
      category,
    },
  });
};
