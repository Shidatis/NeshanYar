
"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getMaterialCategoryRule } from "./MaterialRules";
import { getEdgeDefaults } from "@/modules/dashboard/pricing/form/modules/edge/Edge.default";
const emptyMaterial = {
  materialName: null,
  brandName: null,
  materialColor: null,
  materialThickness: null,
};

const MaterialCategoryReset = () => {
  const { control, setValue, getFieldState } =
    useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const category = boardType?.id ?? null;

  const previousCategory = useRef(category);

  useEffect(() => {
    // اگر دسته تغییر نکرده باشد
    if (previousCategory.current === category) return;

    previousCategory.current = category;

    // تغییر ناشی از بارگذاری اولیه فرم نباشد
    if (!getFieldState("boardType").isDirty) return;

    const rule = getMaterialCategoryRule(category);

    // تنظیم مجدد حالت لایه
    setValue(
      "layerMode",
      rule?.fixedLayerMode ??
      rule?.defaultLayerMode ?? null,
      { shouldDirty: true }
    );

    // پاک‌سازی و تنظیم جنس ثابت لایه اول
    setValue(
      "modules.material.layer1.material",
      {
        ...emptyMaterial,
        materialName:
          rule?.fixedMaterialNames.layer1 ?? null,
      },
      { shouldDirty: true }
    );

    // پاک‌سازی و تنظیم جنس ثابت لایه دوم
    setValue(
      "modules.material.layer2.material",
      {
        ...emptyMaterial,
        materialName:
          rule?.fixedMaterialNames.layer2 ?? null,
      },
      { shouldDirty: true }
    );
    setValue("modules.material.woodThickness", null, {
      shouldDirty: true,
      shouldValidate: false,
    });
    // پاک‌سازی ضخامت چوب
setValue("modules.material.woodThickness", null, {
  shouldDirty: true,
  shouldValidate: false,
});

// پاک‌سازی پانچ متریال هر دو لایه هنگام تغییر دسته
for (const layer of ["layer1", "layer2"] as const) {
  setValue(`modules.material.${layer}.enablePunch`, false, {
    shouldDirty: true,
  });

  setValue(`modules.material.${layer}.punchId`, null, {
    shouldDirty: true,
  });
}

// غیرفعال‌کردن پانچ لبه در دسته‌های غیرمجاز
  setValue("modules.edge.enablePunch", false, {
    shouldValidate: false,
    shouldDirty: false,
  });

  setValue("modules.edge.punchId", null, {
    shouldValidate: false,
    shouldDirty: false,
  });
  
  setValue("modules.edge", getEdgeDefaults(), {
    shouldDirty: true,
    shouldValidate: false,
  });

  }, [category, getFieldState, setValue]);

  return null;
};

export default MaterialCategoryReset;
