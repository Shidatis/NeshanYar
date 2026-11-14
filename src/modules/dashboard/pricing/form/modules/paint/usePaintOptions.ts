import { useApiQuery } from "st/hooks/useApi";

import type { PaintOptionsResponse } from "./Paint.types";
import { GetApi } from "st/constants/api";

export const usePaintOptions = (category: string) => {
  return useApiQuery<PaintOptionsResponse>({
    url: GetApi.paintColorOptions.url,
    queryKey: GetApi.paintColorOptions.key,
    params: { category: category },
  });
};
