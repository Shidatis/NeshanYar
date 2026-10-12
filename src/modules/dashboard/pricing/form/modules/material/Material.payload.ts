
import type {
    LayerMode,
    PricingFormValues,
  } from "@/modules/dashboard/pricing/PricingForm.types";
  
  import { getMaterialCategoryRule } from "./materialRules";
  
  type MaterialFormValues =
    PricingFormValues["modules"]["material"]["layer1"]["material"];
  
  type MaterialDataPayload = {
    materialName: string | null;
    brandName: string | null;
    materialColor: string | null;
    materialThickness: number | null;
  };
  
  type MaterialLayerPayload = {
    material: MaterialDataPayload;
  };
  
  export type MaterialPayload = {
    category: string;
    layerMode: LayerMode;
    layer1: MaterialLayerPayload;
    layer2?: MaterialLayerPayload;
    woodThickness?: number | null;
  };

    const PLEXI_COLOR = "قرمز";
    const PLEXI_THICKNESS = 2.8;
  
  // تبدیل مقدار Combobox به عدد
  const toNumber = (
    value: string | null | undefined
  ): number | null => {
    if (value == null || value.trim() === "") {
      return null;
    }
  
    const result = Number(value);
  
    if (!Number.isFinite(result)) {
      throw new Error("مقدار عددی متریال نامعتبر است.");
    }
  
    return result;
  };
  
  // تبدیل اطلاعات یک لایه
  
const buildLayerPayload = (
    values: MaterialFormValues,
    category: string,
    layer: "layer1" | "layer2"
  ): MaterialLayerPayload => {
    const rule = getMaterialCategoryRule(category);
  
    const materialName =
      rule?.fixedMaterialNames[layer] ??
      values.materialName;
  
    const isPlexi = materialName === "پلکسی";
  
    const showThickness =
      layer === "layer1" &&
      Boolean(rule?.showLayer1Thickness);
  
    return {
      material: {
        materialName,
  
        brandName: values.brandName,
  
        materialColor: isPlexi
          ? PLEXI_COLOR
          : values.materialColor,
  
        materialThickness: isPlexi
          ? PLEXI_THICKNESS
          : showThickness
            ? toNumber(values.materialThickness)
            : null,
      },
    };
  };
  
  
  // ساخت Payload متریال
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
  
      layer1: buildLayerPayload(
        material.layer1.material,
        category,
        "layer1"
      ),
  
      ...(effectiveLayerMode === "Double" && {
        layer2: buildLayerPayload(
          material.layer2.material,
          category,
          "layer2"
        ),
      }),
  
      ...(rule?.showWoodThickness && {
        woodThickness: toNumber(material.woodThickness),
      }),
    };
  };
  