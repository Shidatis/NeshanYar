
import type {
    PricingFormValues,
    PricingConfigData,
  } from "@/modules/dashboard/pricing/form/PricingForm.types";
  
  import { getMaterialCategoryRule } from "../material/MaterialRules";
  
  // -----------------------------------------
  // ساختار خروجی Edge
  // -----------------------------------------
  
  export type EdgePayload = {
    property: {
      brandName: string | null;
      edgeColor: string | null;
      edgeColor2: string | null;
      edgeThickness: number | null;
      edgeSize: number | null;
      implementationModel: string | null;
    };
    enablePunch: boolean;
    punchId: number | null;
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
      throw new Error("مقدار عددی لبه نامعتبر است.");
    }
  
    return result;
  };
  
  // -----------------------------------------
  // ساخت Payload ماژول Edge
  // -----------------------------------------
  
  export const buildEdgePayload = (
    values: PricingFormValues,
    config: PricingConfigData
  ): EdgePayload | null => {
    const category = values.boardType?.id;
  
    if (!category) {
      throw new Error("نوع تابلو انتخاب نشده است.");
    }
  
    // اگر ماژول Edge برای این دسته وجود نداشته باشد
    if (!config.edge) {
      return null;
    }
  
    const rule = getMaterialCategoryRule(category);
  
    const edge = values.modules.edge;
  
    // ضخامت لبه فقط برای دسته‌های فلزی
    const canHaveThickness =
      rule?.showEdgeThickness === true;

    const canHaveImplementationModel =
      rule?.showEdgeImplementationModel === true || category === "Plastic";

    // بررسی مجاز بودن پانچ لبه
    const canEdgePunch =
      rule?.canEdgePunch !== false;
  
    const enablePunch =
      canEdgePunch &&
      edge.enablePunch === true;
  
    // تبدیل شناسه پانچ
    const punchId = enablePunch
      ? toNumber(edge.punchId)
      : null;
  
    // پانچ فعال نباید بدون شناسه باشد
    if (enablePunch && punchId === null) {
      throw new Error("نوع پانچ لبه انتخاب نشده است.");
    }
  
    return {
      property:{
        brandName: edge.brandName,
  
      edgeColor: edge.edgeColor,
  
      // رنگ دوم فقط در صورت نیاز
      edgeColor2:
        config.edgeRequiresSecondColor
          ? edge.secondEdgeColor
          : null,
  
      // ضخامت فقط برای فلزات
      edgeThickness: canHaveThickness
        ? toNumber(edge.edgeThickness)
        : null,
  
      edgeSize: toNumber(edge.edgeSize),

      implementationModel: canHaveImplementationModel
        ? edge.implementationModel
        : null,
    },
    enablePunch,
    punchId,
    };
  };
  