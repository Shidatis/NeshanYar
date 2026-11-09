import { keepPreviousData } from "@tanstack/react-query";
import { useWatch, type UseFormReturn } from "react-hook-form";

import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";

import type {
  PricingConfigData,
  PricingConfigResponse,
  PricingFormValues,
} from "./PricingForm.types";

export type PricingOptionsState = {
  // تنظیمات متعلق به دسته فعلی فرم (یا null)
  currentConfig: PricingConfigData | null;
  categories: PricingConfigData["categories"] | undefined;
  isConfigError: boolean;
  // تنظیمات تازه (نه placeholder قبلی) و useWatch هم‌گام با مقادیر واقعی فرم
  isFreshConfigForValues: boolean;
};

/**
 * دریافت تنظیمات قیمت‌گذاری بر اساس دسته، حالت لایه و جنس لایه‌ها.
 */
export const usePricingOptions = (
  methods: UseFormReturn<PricingFormValues>,
): PricingOptionsState => {
  const boardType = useWatch({ control: methods.control, name: "boardType" });

  const layerMode = useWatch({ control: methods.control, name: "layerMode" });

  const layer1MaterialName = useWatch({
    control: methods.control,
    name: "modules.material.layer1.material.materialName",
  });

  const layer2MaterialName = useWatch({
    control: methods.control,
    name: "modules.material.layer2.material.materialName",
  });

  const category = boardType?.id ?? null;

  // ارسال لایه دوم فقط در حالت Double
  const effectiveLayer2MaterialName =
    layerMode === "Double" ? layer2MaterialName : null;

  const {
    data,
    isPlaceholderData: isConfigPlaceholder,
    isError: isConfigError,
  } = useApiQuery<PricingConfigResponse>({
    url: GetApi.options.url,

    queryKey: [
      GetApi.options.key,
      category,
      layerMode,
      layer1MaterialName,
      effectiveLayer2MaterialName,
    ],

    params: {
      category: category ?? undefined,
      layerMode: layerMode ?? undefined,
      layer1MaterialName: layer1MaterialName ?? undefined,
      layer2MaterialName: effectiveLayer2MaterialName ?? undefined,
    },

    queryOptions: {
      enabled: !!category && !!layerMode,
      placeholderData: keepPreviousData,
    },
  });

  const configData = data?.data;

  const currentConfig =
    configData?.selectedCategory === category ? configData : null;

  // useWatch باید با مقادیر واقعی فرم پس از reset هم‌گام شده باشد
  const formValuesSnapshot = methods.getValues();
  const isWatchInSync =
    category === (formValuesSnapshot.boardType?.id ?? null) &&
    layerMode === formValuesSnapshot.layerMode &&
    layer1MaterialName ===
      formValuesSnapshot.modules.material.layer1.material.materialName &&
    layer2MaterialName ===
      formValuesSnapshot.modules.material.layer2.material.materialName;

  return {
    currentConfig,
    categories: configData?.categories,
    isConfigError,
    isFreshConfigForValues:
      !!currentConfig && !isConfigPlaceholder && isWatchInSync,
  };
};
