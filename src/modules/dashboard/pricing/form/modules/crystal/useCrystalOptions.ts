import { useApiQuery } from "structure/hooks/useApi";

import type { CrystalOptionsResponse } from "./Crystal.types";
import { GetApi } from "st/constants/api";

type CrystalOptionsParams = {
  model?: string | null;
};

export const useCrystalOptions = (
  params: CrystalOptionsParams = {},
  enabled = true
) => {
  const { model } = params;

  return useApiQuery<CrystalOptionsResponse>({
    queryKey: [
      GetApi.crystalOptions.key,
      model ?? null,
    ],
    url: GetApi.crystalOptions.url,
    params: 
      params,
    queryOptions: {
      enabled,
    },
  });
};
