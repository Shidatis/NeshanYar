import type { PricingFormValues } from "../../PricingForm.types";

export type PaintPayload = {
  color: string;
};

const IRON_CATEGORIES = ["SimpleIron", "RingIron", "VacuumIronRing"];

export const canUsePaint = (
  category: string | null | undefined,
  cutMaterialName: string | null | undefined,
): boolean =>
  IRON_CATEGORIES.includes(category ?? "") ||
  (category === "Cut" && cutMaterialName === "آهن");

export const buildPaintPayload = (
  values: PricingFormValues,
): PaintPayload | null => {
  const paint = values.modules.paint;
  const category = values.boardType?.id;
  const cutMaterialName = values.modules.material.layer1.material.materialName;
  const enabled =
    paint.enabled === true && canUsePaint(category, cutMaterialName);

  if (!enabled || !paint.color) {
    return null;
  }

  return {
    color: paint.color,
  };
};
