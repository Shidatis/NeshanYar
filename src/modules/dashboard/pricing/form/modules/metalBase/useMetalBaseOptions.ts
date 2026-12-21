
import { keepPreviousData } from "@tanstack/react-query";
import { useApiQuery } from "st/hooks/useApi";
import { GetApi } from "st/constants/api";

import type { MetalBaseOptionsResponse } from "./MetalBase.types";

type MetalBaseOptionsParams = {
  category: string;
  doughyBrandName?: string | null;
  enabled: boolean;
  metalPlasticBrandName?: string | null;
  metalPlasticEdgeColor?: string | null;
};

export const useMetalBaseOptions = ({
  category,
  doughyBrandName,
  enabled,
  metalPlasticBrandName,
  metalPlasticEdgeColor,
}: MetalBaseOptionsParams) => {
  return useApiQuery<MetalBaseOptionsResponse>({
    url: GetApi.metalBaseOptions.url,

    queryKey: [
      ...GetApi.metalBaseOptions.key,
      category,
      doughyBrandName ?? null,
      metalPlasticBrandName ?? null,
      metalPlasticEdgeColor ?? null,
    ],

    params: {
      category,
      doughyBrandName: doughyBrandName ?? undefined,
      metalPlasticBrandName: metalPlasticBrandName ?? undefined,
      metalPlasticEdgeColor: metalPlasticEdgeColor ?? undefined,
    },

    queryOptions: {
      enabled: enabled,
      // داده‌ی قبلی تا رسیدن پاسخ جدید می‌ماند تا فیلدهای انتخاب‌شده چشمک نزنند
      placeholderData: keepPreviousData,
    },
  });
};
