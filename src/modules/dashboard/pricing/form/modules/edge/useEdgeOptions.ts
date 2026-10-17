
import { useApiQuery } from "st/hooks/useApi";
import { GetApi } from "st/constants/api";

import type {
  EdgeOptionsParams,
  EdgeOptionsResponse,
} from "./Edge.types";

export const useEdgeOptions = (
  {
    category,
    brandName,
    edgeColor,
    edgeColor2,
    edgeThickness,
    edgeSize,
    implementationModel,
  }: EdgeOptionsParams,
  enabled = true
) => {
  return useApiQuery<EdgeOptionsResponse>({
    url: GetApi.edgeOptions.url,

    queryKey: [
      GetApi.edgeOptions.key,
      category,
      brandName,
      edgeColor,
      edgeColor2,
      edgeThickness,
      edgeSize,
      implementationModel,
    ],

    params: {
      category,
      brandName: brandName || undefined,
      edgeColor: edgeColor || undefined,
      edgeColor2: edgeColor2 || undefined,
      edgeThickness: edgeThickness ?? undefined,
      edgeSize: edgeSize ?? undefined,
      implementationModel:
        implementationModel || undefined,
    },

    queryOptions: {
      enabled: enabled && !!category,
      placeholderData: (previousData) => previousData,
    },
  });
};
