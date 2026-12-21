
import { useApiQuery } from "st/hooks/useApi";

import type {
  MaterialOptionsParams,
  MaterialOptionsResponse,
} from "./Material.types";
import { GetApi } from "st/constants/api";

export const useMaterialOptions = (
  {
    category,
    layer,
    layerMode,
    materialName,
    brandName,
    materialColor,
    materialThickness,
  }: MaterialOptionsParams,
  enabled = true
) => {
  const isEnabled =
    enabled &&
    !!category &&
    !!layerMode &&
    (layer !== "layer2" || layerMode === "Double");

  return useApiQuery<MaterialOptionsResponse>({
    url: GetApi.materialOptions.url,

    queryKey: [
      GetApi.materialOptions.key,
      category,
      layer,
      layerMode,
      materialName,
      brandName,
      materialColor,
      materialThickness,
    ],

    params: {
      category: category ?? undefined,
      layer,
      layerMode: layerMode ?? undefined,
      materialName: materialName || undefined,
      brandName: brandName || undefined,
      materialColor: materialColor || undefined,
      materialThickness: materialThickness ?? undefined,
    },

    queryOptions: {
      enabled: isEnabled,
    },
  });
};
