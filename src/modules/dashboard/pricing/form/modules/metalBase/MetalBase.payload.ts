import type { PricingFormValues } from "../../PricingForm.types";

export type MetalBasePayload = {
  baseType: string;
  baseHeight: number;
};

export type DoughyPayload = {
  enabled: boolean;
  brandName: string | null;
  thickness: string | null;
  margin: string | null;
};

export type DoubleEdgeRingPayload = {
  enabled: boolean;
  edgeSize: string | null;
};

export type MetalPlasticPayload = {
  enabled: boolean;
  brandName: string | null;
  edgeColor: string | null;
  plasticEdgeSize: string | null;
};

export const buildMetalBasePayload = (
  values: PricingFormValues,
): MetalBasePayload | null => {
  const metalBase = values.modules.metalBase;
  const category = values.boardType?.id;

  const enabled =
    metalBase.enabled === true &&
    !!category &&
    (category.includes("Iron") || category.includes("Steel"));

  if (!enabled || !metalBase.baseType) {
    return null;
  }

  return {
    baseType: metalBase.baseType,
    baseHeight: Number(metalBase.baseHeight),
  };
};

export const buildDoughyPayload = (
  values: PricingFormValues,
): DoughyPayload => {
  const metalBase = values.modules.metalBase;

  return {
    enabled: metalBase.doughy.enabled,
    brandName: metalBase.doughy.brandName,
    thickness: metalBase.doughy.thickness,
    margin: metalBase.doughy.margin,
  };
};

export const buildDoubleEdgeRingPayload = (
  values: PricingFormValues,
): DoubleEdgeRingPayload => {
  const metalBase = values.modules.metalBase;

  return {
    enabled: metalBase.doubleEdgeRing.enabled,
    edgeSize: metalBase.doubleEdgeRing.edgeSize,
  };
};

export const buildMetalPlasticPayload = (
  values: PricingFormValues,
): MetalPlasticPayload => {
  const metalBase = values.modules.metalBase;

  return {
    enabled: metalBase.metalPlastic.enabled,
    brandName: metalBase.metalPlastic.brandName,
    edgeColor: metalBase.metalPlastic.edgeColor,
    plasticEdgeSize: metalBase.metalPlastic.edgeSize,
  };
};
