"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getMaterialCategoryRule } from "./MaterialRules";
import { getEdgeDefaults } from "@/modules/dashboard/pricing/form/modules/edge/Edge.default";
import { getPvcDefaults } from "@/modules/dashboard/pricing/form/modules/pvc/Pvc.defaults";
import { getSmdDefaults } from "@/modules/dashboard/pricing/form/modules/smd/Smd.defaults";
import { getCrystalDefaults } from "@/modules/dashboard/pricing/form/modules/crystal/Crystal.defaults";
import { getPaintDefaults } from "@/modules/dashboard/pricing/form/modules/paint/Paint.default";
import { getMetalBaseDefaults } from "@/modules/dashboard/pricing/form/modules/metalBase/MetalBase.defaults";
import { getWoodDefaults } from "@/modules/dashboard/pricing/form/modules/wood/Wood.defaults";

const emptyMaterial = {
  materialName: null,
  brandName: null,
  materialColor: null,
  materialThickness: null,
};

const MaterialCategoryReset = () => {
  const { control, setValue, getFieldState, clearErrors } =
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
      rule?.fixedLayerMode ?? rule?.defaultLayerMode ?? null,
      { shouldDirty: true },
    );

    // پاک‌سازی و تنظیم جنس ثابت لایه اول
    setValue(
      "modules.material.layer1.material",
      {
        ...emptyMaterial,
        materialName: rule?.fixedMaterialNames.layer1 ?? null,
      },
      { shouldDirty: true },
    );

    // پاک‌سازی و تنظیم جنس ثابت لایه دوم
    setValue(
      "modules.material.layer2.material",
      {
        ...emptyMaterial,
        materialName: rule?.fixedMaterialNames.layer2 ?? null,
      },
      { shouldDirty: true },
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

    setValue("modules.pvc", getPvcDefaults(), {
      shouldDirty: true,
      shouldValidate: false,
    });

    setValue("modules.smd", getSmdDefaults(), {
      shouldDirty: true,
      shouldValidate: false,
    });
    setValue("modules.crystal", getCrystalDefaults(), {
      shouldDirty: true,
      shouldValidate: false,
    });
    setValue("modules.paint", getPaintDefaults(), {
      shouldDirty: true,
      shouldValidate: false,
    });
    setValue("modules.metalBase", getMetalBaseDefaults(), {
      shouldDirty: true,
      shouldValidate: false,
    });
    setValue("modules.wood", getWoodDefaults(), {
      shouldDirty: true,
      shouldValidate: false,
    });
    clearErrors([
      "modules.pvc",
      "modules.smd",
      "modules.crystal",
      "modules.edge",
      "modules.material",
      "modules.paint",
      "modules.metalBase",
      "modules.wood",
    ]);
  }, [category, getFieldState, setValue, clearErrors]);

  return null;
};

export default MaterialCategoryReset;
