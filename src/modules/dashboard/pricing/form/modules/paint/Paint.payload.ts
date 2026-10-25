
import type { PricingFormValues } from "../../PricingForm.types";

export type PaintPayload = {
  color: string;
};

const IRON_CATEGORIES = [
  "SimpleIron",
  "RingIron",
  "VacuumIronRing",
];

export const buildPaintPayload = (
  values: PricingFormValues
): PaintPayload | null => {
  const paint = values.modules.paint;
  const category = values.boardType?.id;

  const enabled =
    paint.enabled === true &&
    !!category &&
    IRON_CATEGORIES.includes(category);

  if (!enabled || !paint.color) {
    return null;
  }

  return {
    color: paint.color,
  };
};
