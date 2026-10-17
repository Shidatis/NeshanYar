
import type {
  LayerMode,
  PricingFormValues,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getMaterialCategoryRule } from "./MaterialRules";

// اطلاعات فرم یک لایه
type MaterialLayerFormValues =
  PricingFormValues["modules"]["material"]["layer1"];

// اطلاعات متریال در Payload
type MaterialDataPayload = {
  materialName: string | null;
  brandName: string | null;
  materialColor: string | null;
  materialThickness: number | null;
};

// خروجی هر لایه شامل متریال و پانچ
type MaterialLayerPayload = {
  material: MaterialDataPayload;
  enablePunch: boolean;
  punchId: number | null;
  khash: number | null;
};

export type MaterialPayload = {
  category: string;
  layerMode: LayerMode;
  layer1: MaterialLayerPayload;
  layer2?: MaterialLayerPayload;
  woodThickness?: number | null;
};


// -----------------------------------------
// تبدیل مقدار Combobox به عدد
// -----------------------------------------

const toNumber = (
  value: string | null | undefined
): number | null => {
  if (value == null || value.trim() === "") {
    return null;
  }

  const result = Number(value);

  if (!Number.isFinite(result)) {
    throw new Error("مقدار عددی نامعتبر است.");
  }

  return result;
};

// -----------------------------------------
// ساخت Payload هر لایه
// -----------------------------------------

const buildLayerPayload = (
  values: MaterialLayerFormValues,
  category: string,
  layer: "layer1" | "layer2"
): MaterialLayerPayload => {
  const rule = getMaterialCategoryRule(category);

  const material = values.material;

  // جنس ثابت یا انتخاب‌شده
  const materialName =
    rule?.fixedMaterialNames[layer] ??
    material.materialName;

  const isPlexi = materialName === "پلکسی";
  const isIron = materialName === "آهن";

  // بررسی امکان انتخاب ضخامت
  const canHaveThickness =
    layer === "layer1"
      ? rule?.showLayer1Thickness === true
      : rule?.showLayer2Thickness === true;

  // بررسی مجاز بودن پانچ متریال
  const canMaterialPunch =
    rule?.canMaterialPunch !== false;

  // پانچ فقط در صورت مجاز بودن و فعال بودن
    const enablePunch =
    canMaterialPunch && values.enablePunch === true;
  
  const punchId = enablePunch
    ? toNumber(values.punchId)
    : null;
  
  if (enablePunch && punchId === null) {
    throw new Error(`نوع پانچ ${layer} انتخاب نشده است.`);
  }

  const khash = values.khash ? 1 : 0;

  return {
    material: {
      materialName,

      brandName: material.brandName,

      materialColor: isPlexi || isIron
        ? null
        : material.materialColor,

      materialThickness: isPlexi
        ? null
        : canHaveThickness
          ? toNumber(material.materialThickness)
          : null,
    },

    // پانچ مستقل هر لایه
    enablePunch,

    punchId,
    khash:khash,
  };
};

// -----------------------------------------
// ساخت Payload متریال
// -----------------------------------------

export const buildMaterialPayload = (
  values: PricingFormValues
): MaterialPayload => {
  const category = values.boardType?.id;
  const layerMode = values.layerMode;

  if (!category) {
    throw new Error("نوع تابلو انتخاب نشده است.");
  }

  if (!layerMode) {
    throw new Error("مدل اجرای لایه‌ها انتخاب نشده است.");
  }

  const rule = getMaterialCategoryRule(category);

  const material = values.modules.material;

  const effectiveLayerMode =
    rule?.fixedLayerMode ?? layerMode;

  return {
    category,
    layerMode: effectiveLayerMode,

    // لایه اول
    layer1: buildLayerPayload(
      material.layer1,
      category,
      "layer1"
    ),

    // لایه دوم فقط در حالت Double
    ...(effectiveLayerMode === "Double" && {
      layer2: buildLayerPayload(
        material.layer2,
        category,
        "layer2"
      ),
    }),

    // ضخامت چوب فقط برای دسته‌های مجاز
    ...(rule?.showWoodThickness && {
      woodThickness: toNumber(
        material.woodThickness
      ),
    }),
  };
};
