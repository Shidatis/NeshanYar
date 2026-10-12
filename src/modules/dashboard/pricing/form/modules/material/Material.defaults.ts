
import type { PricingFormValues } from "@/modules/dashboard/pricing/PricingForm.types";

import { getMaterialCategoryRule } from "./materialRules";

type MaterialLayerValues =
  PricingFormValues["modules"]["material"]["layer1"];

// مقادیر اولیه یک لایه
export const getEmptyMaterialLayer = (): MaterialLayerValues => ({
  material: {
    materialName: null,
    brandName: null,
    materialColor: null,
    materialThickness: null,
  },
});

// مقادیر اولیه کل ماژول متریال
export const getMaterialDefaults = (
  category: string = "Chanelium"
): PricingFormValues["modules"]["material"] => {
  const rule = getMaterialCategoryRule(category);

  const layer1 = getEmptyMaterialLayer();
  const layer2 = getEmptyMaterialLayer();

  return {
    layer1: {
      ...layer1,
      material: {
        ...layer1.material,
        materialName:
          rule?.fixedMaterialNames.layer1 ?? null,
      },
    },

    layer2: {
      ...layer2,
      material: {
        ...layer2.material,
        materialName:
          rule?.fixedMaterialNames.layer2 ?? null,
      },
    },

    woodThickness: null,
  };
};
