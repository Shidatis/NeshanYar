
import type { PricingFormValues } from "../../PricingForm.types";

export type MetalBasePayload = {
  baseType: string;
  baseHeight: number;
};

export const buildMetalBasePayload = (
  values: PricingFormValues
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
