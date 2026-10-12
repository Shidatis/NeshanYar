import { MaterialSelectionValues } from "./form/modules/material/Material.types";

export type BoardTypeOption = {
    id: string;
    label: string;
  };
  
export type PricingFormValues = {
  fileAddress: string | null;
  description: string | null;
  title: string;
  boardType: BoardTypeOption | null;

  layerMode: LayerMode | null; // اضافه شود

  modules: {
    material: {
      layer1: {
        material: MaterialSelectionValues;
      };
      layer2: {
        material: MaterialSelectionValues;
      };
      woodThickness: string | null;
    };
  };
};
  
  // مشخصات متریال هر لایه
  export type MaterialOptions = {
    materialNames: string[];
    brandNames: string[];
    materialColors: string[];
    materialThicknesses: number[];
    defaultMaterialName: string | null;
  };
  
  export type LayerMode = "Single" | "Double";

  export type LayerModeOption = {
    value: LayerMode;
    label: string;
  };
  
  // وضعیت لایه دوم
  export type SecondLayerStateOption = {
    value: number;
    label: string;
  };
  
  // انواع پانچ
  export type PunchOption = {
    id: number;
    punchTitle: string;
    punchModel: string;
    isDefault: boolean;
  };
  
  // اطلاعات دریافتی از API
  export type PricingConfigData = {
    categories: {
      value: string;
      label: string;
    }[];
  
    selectedCategory: string | null;
  
    layerModes: LayerModeOption[];
  
    secondLayerStates: SecondLayerStateOption[];
  
    punches: PunchOption[];
  
    layer1: MaterialOptions | null;
    layer2: MaterialOptions | null;
    pvc: MaterialOptions | null;
  };
  
  // Response نهایی API
  export type PricingConfigResponse = {
    data: PricingConfigData;
    meta: Record<string, unknown>;
  };