import type { LayerMode } from "@/modules/dashboard/pricing/PricingForm.types";

export type MaterialCategoryRule = {
  // حالت اجباری لایه؛ اگر تعریف نشود قابل انتخاب است
  fixedLayerMode?: LayerMode;
  defaultLayerMode?: LayerMode;
  // جنس ثابت هر لایه
  fixedMaterialNames: {
    layer1?: string;
    layer2?: string;
  };
  showLayer1Thickness?:boolean;
  showWoodThickness?:boolean;
};

export const materialCategoryRules: Record<
  string,
  MaterialCategoryRule
> = {
  // چنلیوم
  Chanelium: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "پلکسی",
    },
  },

  // سوئدی
  Swedish: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "پلکسی",
    },
  },

  // سوئدی مکس
  SwedishMax: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "پلکسی",
    },
  },

  // پلاستیک
  Plastic: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "پلکسی",
    },
  },

  // استیل ساده
  SimpleSteel: {
    fixedLayerMode: "Single",
    fixedMaterialNames: {
      layer1: "استیل",
    },
    showLayer1Thickness: true,
  },

  // آهن ساده
  SimpleIron: {
    fixedLayerMode: "Single",
    fixedMaterialNames: {
      layer1: "آهن",
    },
    showLayer1Thickness: true,
  },

  // استیل رینگی
  RingSteel: {
    fixedLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "استیل",
      layer2: "پلکسی",
    },
    showLayer1Thickness: true,
  },

  // آهن رینگی
  RingIron: {
    fixedLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "آهن",
      layer2: "پلکسی",
    },
    showLayer1Thickness: true,
  },

  // وکیوم با رینگ آهن
  VacuumIronRing: {
    fixedLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "آهن",
      layer2: "پلکسی",
    },
    showLayer1Thickness: true,
    showWoodThickness: true,
  },

  // وکیوم با رینگ استیل
  VacuumSteelRing: {
    fixedLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "استیل",
      layer2: "پلکسی",
    },
    showLayer1Thickness: true,
    showWoodThickness: true,
  },
  Cut: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {},
  },
};

export const getMaterialCategoryRule = (
  category: string | null | undefined
): MaterialCategoryRule | undefined => {
  if (!category) return undefined;

  return materialCategoryRules[category];
};
