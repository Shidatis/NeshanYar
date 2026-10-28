import type { PricingConfigData, PricingFormValues } from
  "@/modules/dashboard/pricing/form/PricingForm.types";

import { buildMaterialPayload } from
  "./modules/material/Material.payload";
import { buildEdgePayload } from "./modules/edge/Edge.payload";
import { buildPvcPayload } from "./modules/pvc/Pvc.payload";
import { buildSmdPayload } from "./modules/smd/Smd.payload";
import { buildCrystalPayload } from "./modules/crystal/Crystal.payload";
import { buildPaintPayload } from "./modules/paint/Paint.payload";
import { buildDoubleEdgeRingPayload, buildDoughyPayload, buildMetalBasePayload, buildMetalPlasticPayload } from "./modules/metalBase/MetalBase.payload";
import { buildWoodPayload } from "./modules/wood/Wood.payload";

export const buildPricingPayload = (
  values: PricingFormValues,
  config: PricingConfigData
) => {
  const material = buildMaterialPayload(values);

  return {
    fileAddress: values.fileAddress,
    title: values.title,
    description: values.description,
    ...material,
    edge: buildEdgePayload(values,config),
    pvc: buildPvcPayload(values),
    smd: buildSmdPayload(values, config),
    crystal: buildCrystalPayload(values),
    paint: buildPaintPayload(values),
    metals: buildMetalBasePayload(values),
    doughy: buildDoughyPayload(values),
    doubleEdgeRing: buildDoubleEdgeRingPayload(values),
    wood: buildWoodPayload(values),
    metalPlastic: buildMetalPlasticPayload(values),
  };
};