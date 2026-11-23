import type {
  PricingConfigData,
  PricingFormValues,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import { buildMaterialPayload } from "./modules/material/Material.payload";
import { buildEdgePayload } from "./modules/edge/Edge.payload";
import { buildPvcPayload } from "./modules/pvc/Pvc.payload";
import { buildSmdPayload } from "./modules/smd/Smd.payload";
import { buildCrystalPayload } from "./modules/crystal/Crystal.payload";
import { buildPaintPayload } from "./modules/paint/Paint.payload";
import {
  buildDoubleEdgeRingPayload,
  buildDoughyPayload,
  buildMetalBasePayload,
  buildMetalPlasticPayload,
} from "./modules/metalBase/MetalBase.payload";
import { buildWoodPayload } from "./modules/wood/Wood.payload";
import { buildPricingSaveFields } from "./PricingSaveTarget.payload";
import { buildPowerPayload } from "./modules/power/Power.payload";

export type PricingPayloadContext = {
  source?: string | null;
  id?: string | null;
  salesOpportunityId?: string | null;
};

export const buildPricingPayload = (
  values: PricingFormValues,
  config: PricingConfigData,
  context: PricingPayloadContext = {},
) => {
  const material = buildMaterialPayload(values);
  const saveFields = buildPricingSaveFields(
    context.source,
    context.id,
    context.salesOpportunityId,
  );
  return {
    fileAddress: values.fileAddress,
    title: values.title,
    description: values.description,
    ...material,
    edge: buildEdgePayload(values, config),
    pvc: buildPvcPayload(values),
    smd: buildSmdPayload(values, config),
    crystal: buildCrystalPayload(values),
    paint: buildPaintPayload(values),
    metals: buildMetalBasePayload(values),
    doughy: buildDoughyPayload(values),
    doubleEdgeRing: buildDoubleEdgeRingPayload(values),
    wood: buildWoodPayload(values),
    metalPlastic: buildMetalPlasticPayload(values),
    power: buildPowerPayload(values),
    ...saveFields,
    enableCutGlue: values.enableCutGlue,
    punchInsteadOfScrew: values.punchInsteadOfScrew,
  };
};
