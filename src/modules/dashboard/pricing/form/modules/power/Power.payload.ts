import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

export type PowerPayload = {
  proportionalToSmd: boolean;
  qualityFactor: string;
};

export const buildPowerPayload = (
  values: PricingFormValues,
): PowerPayload | null => {
  const power = values.modules.power;
  const category = values.boardType?.id;

  const enabled = power.enabled === true && !!category && category !== "Cut";

  if (!enabled || !power.qualityFactor) {
    return null;
  }
  return {
    proportionalToSmd: power.enabled,
    qualityFactor: power.qualityFactor,
  };
};
