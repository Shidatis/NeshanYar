import type {
  LayerMode,
  PricingFormValues,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getMaterialCategoryRule } from "./MaterialRules";

type MaterialLayerFormValues =
  PricingFormValues["modules"]["material"]["layer1"];

type MaterialDataPayload = {
  materialName: string | null;
  brandName: string | null;
  materialColor: string | null;
  materialThickness: number | null;
};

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

const toNumber = (value: string | null | undefined): number | null => {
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
  layer: "layer1" | "layer2",
): MaterialLayerPayload => {
  const rule = getMaterialCategoryRule(category);

  const material = values.material;

  const materialName = rule?.fixedMaterialNames[layer] ?? material.materialName;

  const isPlexi = materialName === "پلکسی";
  const isIron = materialName === "آهن";

  const canHaveThickness =
    layer === "layer1"
      ? rule?.showLayer1Thickness === true
      : rule?.showLayer2Thickness === true;

  const canMaterialPunch = rule?.canMaterialPunch !== false;

  const enablePunch = canMaterialPunch && values.enablePunch === true;

  const punchId = enablePunch ? toNumber(values.punchId) : null;

  if (enablePunch && punchId === null) {
    throw new Error(`نوع پانچ ${layer} انتخاب نشده است.`);
  }

  const khash = values.khash ? 1 : 0;

  return {
    material: {
      materialName,

      // برند هر لایه مستقل است
      brandName: material.brandName,

      // رنگ هر لایه مستقل است
      materialColor: isPlexi || isIron ? null : material.materialColor,

      // ضخامت هر لایه مستقل است
      materialThickness:
        isPlexi && category !== "Cut"
          ? null
          : canHaveThickness
            ? toNumber(material.materialThickness)
            : null,
    },

    enablePunch,
    punchId,
    khash,
  };
};

// -----------------------------------------
// ساخت Payload متریال
// -----------------------------------------

export const buildMaterialPayload = (
  values: PricingFormValues,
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

  const effectiveLayerMode = rule?.fixedLayerMode ?? layerMode;

  // -----------------------------------------
  // جنس مشترک در دسته Cut
  // -----------------------------------------

  const isCut = category === "Cut";

  const cutMaterialName = material.layer1.material.materialName;

  if (isCut && !cutMaterialName) {
    throw new Error("نوع برش انتخاب نشده است.");
  }

  // -----------------------------------------
  // لایه دوم:
  // در Cut فقط جنس از لایه اول گرفته می‌شود
  // سایر مشخصات مستقل باقی می‌مانند
  // -----------------------------------------

  const layer2Values: MaterialLayerFormValues = isCut
    ? {
        ...material.layer2,

        material: {
          ...material.layer2.material,

          materialName: cutMaterialName,
        },
      }
    : material.layer2;

  // -----------------------------------------
  // ساخت Payload
  // -----------------------------------------

  return {
    category,
    layerMode: effectiveLayerMode,

    layer1: buildLayerPayload(material.layer1, category, "layer1"),

    ...(effectiveLayerMode === "Double" && {
      layer2: buildLayerPayload(layer2Values, category, "layer2"),
    }),

    ...(rule?.showWoodThickness && {
      woodThickness: toNumber(material.woodThickness),
    }),
  };
};
