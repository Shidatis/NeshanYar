import type { LayerMode } from "@/modules/dashboard/pricing/form/PricingForm.types";

export type MaterialCategoryRule = {
  // حالت اجباری لایه؛ اگر تعریف نشود قابل انتخاب است
  fixedLayerMode?: LayerMode;
  defaultLayerMode?: LayerMode;
  // جنس ثابت هر لایه
  fixedMaterialNames: {
    layer1?: string;
    layer2?: string;
  };
  showLayer1Thickness?: boolean;
  showWoodThickness?: boolean;
  canMaterialPunch?: boolean;
  canEdgePunch?: boolean;
  showLayer2Thickness?: boolean;
  showEdgeThickness?: boolean;
  showEdgeImplementationModel?: boolean;
};

export const materialCategoryRules: Record<string, MaterialCategoryRule> = {
  // چنلیوم
  Chanelium: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "پلکسی",
    },
    canMaterialPunch: true,
  },

  // سوئدی
  Swedish: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "پلکسی",
    },
    canMaterialPunch: true,
  },

  // سوئدی مکس
  SwedishMax: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "پلکسی",
    },
    canMaterialPunch: true,
  },

  // پلاستیک
  Plastic: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "پلکسی",
    },
    canMaterialPunch: true,
    showEdgeImplementationModel: true,
  },

  // استیل ساده
  SimpleSteel: {
    fixedLayerMode: "Single",
    fixedMaterialNames: {
      layer1: "استیل",
    },
    showEdgeThickness: true,
    canMaterialPunch: true,
    showLayer1Thickness: true,
  },

  // آهن ساده
  SimpleIron: {
    fixedLayerMode: "Single",
    fixedMaterialNames: {
      layer1: "آهن",
    },
    showEdgeThickness: true,
    showLayer1Thickness: true,
    canMaterialPunch: true,
  },

  // استیل رینگی
  RingSteel: {
    fixedLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "استیل",
      layer2: "پلکسی",
    },
    showLayer1Thickness: true,
    showEdgeThickness: true,
    canMaterialPunch: true,
  },

  // آهن رینگی
  RingIron: {
    fixedLayerMode: "Double",
    fixedMaterialNames: {
      layer1: "آهن",
      layer2: "پلکسی",
    },
    showLayer1Thickness: true,
    showEdgeThickness: true,
    canMaterialPunch: true,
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
    canMaterialPunch: false,
    showEdgeThickness: true,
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
    canMaterialPunch: false,
    showEdgeThickness: true,
  },
  Cut: {
    defaultLayerMode: "Double",
    fixedMaterialNames: {},
    canMaterialPunch: false,
    canEdgePunch: false,
    showLayer1Thickness: true,
    showLayer2Thickness: true,
  },
};

export const getMaterialCategoryRule = (
  category: string | null | undefined,
): MaterialCategoryRule | undefined => {
  if (!category) return undefined;

  return materialCategoryRules[category];
};
