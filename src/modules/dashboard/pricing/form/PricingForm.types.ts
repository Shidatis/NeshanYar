import type { MaterialSelectionValues } from "./modules/material/Material.types";
import type { PricingOptionItem } from "./pricingOptionItems";
import type { PvcFormValues } from "./modules/pvc/Pvc.types";
import type {
  EdgeConfigFields,
  EdgeFormValues,
} from "./modules/edge/Edge.types";
import type { SmdFormValues } from "./modules/smd/Smd.types";
import type { CrystalFormValues } from "./modules/crystal/Crystal.types";
import type { PaintFormValues } from "./modules/paint/Paint.types";
import { MetalBaseFormValues } from "./modules/metalBase/MetalBase.types";
import { WoodFormValues } from "./modules/wood/Wood.types";
import type { PowerFormValues } from "./modules/power/Power.types";

export type BoardTypeOption = {
  id: string;
  label: string;
};

export type LayerMode = "Single" | "Double";

// اطلاعات فرم
export type PricingFormValues = {
  fileAddress: string | null;
  description: string | null;
  title: string;
  boardType: BoardTypeOption | null;
  layerMode: LayerMode | null;

  modules: {
    smd: SmdFormValues;
    material: {
      layer1: {
        material: MaterialSelectionValues;
        enablePunch: boolean;
        punchId: string | null;
        khash: number | null;
      };

      layer2: {
        material: MaterialSelectionValues;
        enablePunch: boolean;
        punchId: string | null;
        khash: number | null;
      };

      woodThickness: string | null;
    };

    edge: EdgeFormValues;
    pvc: PvcFormValues;
    crystal: CrystalFormValues;
    paint: PaintFormValues;
    metalBase: MetalBaseFormValues;
    wood: WoodFormValues;
    power: PowerFormValues;
  };
  enableCutGlue?: boolean | null;
  punchInsteadOfScrew?: boolean | null;
};

// انواع پانچ متریال
export type PunchOption = {
  id: number;
  materialName: string;
  punchModel: string;
  isDefault: boolean;
};

// مشخصات هر لایه از API
export type MaterialOptions = {
  materialNames: PricingOptionItem<string>[];
  brandNames: PricingOptionItem<string>[];
  materialColors: PricingOptionItem<string>[];
  materialThicknesses: PricingOptionItem<number>[];
  defaultMaterialName: string | null;

  // پانچ‌های مخصوص همین لایه
  punches: PunchOption[];
};

export type LayerModeOption = {
  value: LayerMode;
  label: string;
};

// وضعیت لایه دوم
export type SecondLayerStateOption = {
  value: number;
  label: string;
};

// اطلاعات دریافتی از API
export type PricingConfigData = {
  smdAllowsFront: boolean;
  categories: {
    value: string;
    label: string;
  }[];

  selectedCategory: string | null;

  layerModes: LayerModeOption[];

  secondLayerStates: SecondLayerStateOption[];

  layer1: MaterialOptions | null;
  layer2: MaterialOptions | null;
  pvc: MaterialOptions | null;
} & EdgeConfigFields;

// Response نهایی API
export type PricingConfigResponse = {
  data: PricingConfigData;
  meta: Record<string, unknown>;
};
