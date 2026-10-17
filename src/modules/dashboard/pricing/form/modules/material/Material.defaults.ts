
import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getMaterialCategoryRule } from "./MaterialRules";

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
  enablePunch: false,
  punchId: null,
  khash: null,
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
      khash: null,
    },

    layer2: {
      ...layer2,
      material: {
        ...layer2.material,
        materialName:
          rule?.fixedMaterialNames.layer2 ?? null,
      },
      khash: null,
    },

    woodThickness: null,
  };
};
