
import type { PricingFormValues } from "../../PricingForm.types";

export type WoodPayload = {
//   brandName: string;
  materialThickness: number;
};

const WOOD_CATEGORIES = [
  "VacuumSteelRing",
  "VacuumIronRing",
];

export const buildWoodPayload = (
  values: PricingFormValues
): WoodPayload | null => {
  const wood = values.modules.wood;
  const category = values.boardType?.id;
    console.log("wood");
  const enabled =
    // wood.enabled === true &&
    !!category &&
    WOOD_CATEGORIES.includes(category);

  if (!enabled || !wood.thickness) {
    return null;
  }

  return {
    // brandName: wood.brandName ?? "A",
    materialThickness: Number(wood.thickness),
  };
};
