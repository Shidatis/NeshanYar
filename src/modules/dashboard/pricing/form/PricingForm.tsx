"use client";

import { keepPreviousData } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";

import RForm from "st/components/Form/RForm";
import MainInfo from "./components/MainInfo";
import BuildDetails from "./components/BuildDetails";
import OrderDetails from "./components/OrderDetails";
import DesignAndDescription from "./components/DesignAndDescription";

import type {
  PricingConfigResponse,
  PricingFormValues,
} from "./PricingForm.types";

import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";

import MaterialCategoryReset from "@/modules/dashboard/pricing/form/modules/material/MaterialCategoryReset";

import { getMaterialDefaults } from "@/modules/dashboard/pricing/form/modules/material/Material.defaults";

import { getEdgeDefaults } from "@/modules/dashboard/pricing/form/modules/edge/Edge.default";
import { getPvcDefaults } from "@/modules/dashboard/pricing/form/modules/pvc/Pvc.defaults";

import { buildPricingPayload } from "./Pricing.payload";
import { useState } from "react";
import type {
  PricingResult,
  PricingResultResponse,
} from "./result/PricingResult.types";
import PricingResultModal from "./result/PricingResultModal";
import Requirements from "./components/Requirements";
import { getSmdDefaults } from "./modules/smd/Smd.defaults";
import { getCrystalDefaults } from "./modules/crystal/Crystal.defaults";
import { getPaintDefaults } from "./modules/paint/Paint.default";
import { getMetalBaseDefaults } from "./modules/metalBase/MetalBase.defaults";
import { getWoodDefaults } from "./modules/wood/Wood.defaults";
const PricingForm = ({ source, id }: { source: string; id: string }) => {
  const [pricingResult, setPricingResult] = useState<PricingResult | null>(
    null,
  );
  const [showPricingResult, setShowPricingResult] = useState(false);
  const methods = useForm<PricingFormValues>({
    defaultValues: {
      fileAddress: null,
      description: null,
      title: "",

      boardType: {
        id: "Chanelium",
        label: "چنلیوم",
      },

      layerMode: "Double",

      modules: {
        material: getMaterialDefaults("Chanelium"),
        edge: getEdgeDefaults(),
        pvc: getPvcDefaults(),
        smd: getSmdDefaults(),
        crystal: getCrystalDefaults(),
        paint: getPaintDefaults(),
        metalBase: getMetalBaseDefaults(),
        wood: getWoodDefaults(),
      },
    },
  });

  // -----------------------------------------
  // مقادیر انتخاب‌شده
  // -----------------------------------------

  const boardType = useWatch({
    control: methods.control,
    name: "boardType",
  });

  const layerMode = useWatch({
    control: methods.control,
    name: "layerMode",
  });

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

  // -----------------------------------------
  // دریافت تنظیمات قیمت‌گذاری
  // -----------------------------------------

  const { data } = useApiQuery<PricingConfigResponse>({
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

  // -----------------------------------------
  // محاسبه قیمت
  // -----------------------------------------

  const { mutate: createPricing, isPending } = useApiMutation({
    url: SendApi.calculatePrice,
    successMessage: "قیمت محاسبه شد",
    successVariant: "info",
    method: "POST",
    invalidateQueries: [GetApi.proformas.key, GetApi.proforma.key(id)],
    onSuccess: (response) => {
      const pricingResult = (response as PricingResultResponse).data;

      setPricingResult(pricingResult);
      setShowPricingResult(true);
    },
  });

  const onSubmit = (values: PricingFormValues) => {
    if (!currentConfig) {
      console.error("تنظیمات قیمت‌گذاری دریافت نشده است.");
      return;
    }
    // console.log("Values:", values);
    const payload = buildPricingPayload(values, currentConfig, { source, id });

    // console.log("Pricing Payload:", payload);

    createPricing(payload);
  };

  // console.log("Pricing:", pricingResult);
  // -----------------------------------------
  // Render
  // -----------------------------------------

  return (
    <>
      <RForm
        methods={methods}
        onSubmit={onSubmit}
        className="p-16x gap-16x flex flex-col xl:flex-row"
      >
        <div className="gap-16x flex w-full flex-col">
          <MaterialCategoryReset />

          <MainInfo />

          <BuildDetails currentConfig={currentConfig} />

          <Requirements config={currentConfig} />

          <DesignAndDescription />
        </div>

        <OrderDetails config={currentConfig} isPending={isPending} />
      </RForm>
      <PricingResultModal
        isOpen={showPricingResult}
        onClose={() => setShowPricingResult(false)}
        result={pricingResult}
      />
    </>
  );
};

export default PricingForm;
