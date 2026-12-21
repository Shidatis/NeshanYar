import type { PricingFormValues } from "../../PricingForm.types";

export type CrystalPayload = {
  color: string;
  position: "Internal" | "External";
};

const DISABLED_CATEGORIES = ["SimpleIron", "SimpleSteel", "Cut"];

export const buildCrystalPayload = (
  values: PricingFormValues,
): CrystalPayload | null => {
  const crystal = values.modules.crystal;
  const category = values.boardType?.id;

  const enabled =
    crystal.enabled === true &&
    !!category &&
    !DISABLED_CATEGORIES.includes(category);

  if (!enabled) {
    return null;
  }

  if (!crystal.color) {
    return null;
  }

  return {
    color: crystal.color,
    position: crystal.position,
  };
};
