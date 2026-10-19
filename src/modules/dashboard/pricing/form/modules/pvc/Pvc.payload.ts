
import type { PricingFormValues } from "../../PricingForm.types";

export type PvcPayload = {
  enabled: boolean;
  material: {
    materialName: string;
    brandName: string | null;
    materialColor: string | null;
    materialThickness: number | null;
  };
  khash: number;
};
export type NestingPayload = {
  margin: number | null;
};
export const buildPvcPayload = (
  values: PricingFormValues
): PvcPayload => {
  const pvc = values.modules.pvc;

  const enabled =
    pvc.needPVC &&
    !!values.boardType?.id;

  const thickness =
    enabled &&
    pvc.thickness != null &&
    pvc.thickness !== ""
      ? Number(pvc.thickness)
      : null;

  return {
    enabled,

    material: {
      materialName: "PVC",
      brandName: enabled ? pvc.brandName : null,
      materialColor: null,
      materialThickness:
        thickness !== null && Number.isFinite(thickness)
          ? thickness
          : null,
    },

    khash: 0,
  };
};
export const buildNestingPayload = (
  values: PricingFormValues
): NestingPayload => {
  const pvc = values.modules.pvc;
  console.log(pvc)
  return {
    margin: Number(pvc.backLightMargin?.label),
  };
};
