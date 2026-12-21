import { useApiQuery } from "st/hooks/useApi";

import type { PowerOptionsResponse } from "./Power.types";
import { GetApi } from "st/constants/api";

export const usePowerOption = () => {
  return useApiQuery<PowerOptionsResponse>({
    url: GetApi.powerOptions.url,
    queryKey: GetApi.powerOptions.key,
  });
};
