import type { LayerMode } from "@/modules/dashboard/pricing/form/PricingForm.types";
import type { PricingOptionItem } from "@/modules/dashboard/pricing/form/pricingOptionItems";

// نوع لایه
export type MaterialLayer = "layer1" | "layer2" | "pvc";

// پارامترهای ورودی API
export type MaterialOptionsParams = {
  // پارامترهای تعیین‌کننده
  category: string | null;
  layer: MaterialLayer;
  layerMode: LayerMode | null;

  // فیلترهای اختیاری
  materialName?: string;
  brandName?: string;
  materialColor?: string;
  materialThickness?: number;
};

// ساختار گزینه‌های دریافتی از API
export type MaterialFieldOptionsDto = {
  materialNames: PricingOptionItem<string>[];
  brandNames: PricingOptionItem<string>[];
  materialColors: PricingOptionItem<string>[];
  materialThicknesses: PricingOptionItem<number>[];
  woodThicknesses?: PricingOptionItem<number>[];
  defaultMaterialName?: string | null;
};

// ساختار Response دریافتی
export type MaterialOptionsResponse = {
  data: MaterialFieldOptionsDto;
  meta: Record<string, unknown>;
};

// مقادیری که کاربر داخل فرم انتخاب می‌کند
export type MaterialSelectionValues = {
  materialName: string | null;
  brandName: string | null;
  materialColor: string | null;
  materialThickness: string | null;
};
