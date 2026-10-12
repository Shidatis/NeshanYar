
"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import { validators } from "st/constants/validators";

import type {
  LayerMode,
  PricingFormValues,
} from "@/modules/dashboard/pricing/PricingForm.types";

import type { MaterialLayer } from "./Material.types";
import { useMaterialOptions } from "./useMaterialOptions";
import { getMaterialCategoryRule } from "./materialRules";

type Props = {
  category: string;
  layer: Exclude<MaterialLayer, "pvc">;
  layerMode: LayerMode;
  fixedMaterialName?: string;
};

const toItems = (values: (string | number)[]) =>
  values.map((value) => ({
    id: String(value),
    label: String(value),
  }));

const MaterialLayerFields = ({
  category,
  layer,
  layerMode,
  fixedMaterialName,
}: Props) => {
  const { control, getValues, setValue } =
    useFormContext<PricingFormValues>();

  const fieldName =
    `modules.material.${layer}.material` as const;

  const materialNamePath =
    `${fieldName}.materialName` as const;

  const isLayer2 = layer === "layer2";
  const layerLabel = isLayer2 ? "لایه دوم" : "لایه اول";

  // قوانین دسته انتخاب‌شده
  const rule = getMaterialCategoryRule(category);

  // ضخامت فقط برای لایه اول دسته‌های مجاز
  const showThickness =
    layer === "layer1" &&
    Boolean(rule?.showLayer1Thickness);

  // -----------------------------------------
  // مقادیر انتخاب‌شده در فرم
  // -----------------------------------------

  const selection = useWatch({
    control,
    name: fieldName,
  });

  const materialName = selection?.materialName ?? null;
  const brandName = selection?.brandName ?? null;

  // -----------------------------------------
  // اعمال جنس ثابت طبق قوانین دسته
  // -----------------------------------------

  useEffect(() => {
    if (!fixedMaterialName) return;

    if (getValues(materialNamePath) !== fixedMaterialName) {
      setValue(materialNamePath, fixedMaterialName, {
        shouldValidate: true,
        shouldDirty: false,
      });
    }
  }, [
    fixedMaterialName,
    materialNamePath,
    getValues,
    setValue,
  ]);

  // -----------------------------------------
  // پاک‌سازی فیلدهایی که نباید وجود داشته باشند
  // -----------------------------------------

  useEffect(() => {
    const colorPath =
      `${fieldName}.materialColor` as const;

    const thicknessPath =
      `${fieldName}.materialThickness` as const;

    // لایه اول رنگ ندارد
    if (!isLayer2 && getValues(colorPath) != null) {
      setValue(colorPath, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    // ضخامت فقط در لایه اول دسته‌های مجاز است
    if (
      !showThickness &&
      getValues(thicknessPath) != null
    ) {
      setValue(thicknessPath, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [
    isLayer2,
    showThickness,
    fieldName,
    getValues,
    setValue,
  ]);

  // -----------------------------------------
  // دریافت جنس‌های متریال
  // -----------------------------------------

  const namesQuery = useMaterialOptions({
    category,
    layer,
    layerMode,
  });

  // -----------------------------------------
  // دریافت برندها بر اساس جنس
  // -----------------------------------------

  const brandsQuery = useMaterialOptions(
    {
      category,
      layer,
      layerMode,
      materialName: materialName ?? undefined,
    },
    !!materialName
  );

  // -----------------------------------------
  // دریافت رنگ فقط برای لایه دوم
  // -----------------------------------------

  const colorsQuery = useMaterialOptions(
    {
      category,
      layer,
      layerMode,
      materialName: materialName ?? undefined,
    },
    isLayer2 && !!materialName
  );

  // -----------------------------------------
  // دریافت ضخامت فقط برای لایه اول مجاز
  // -----------------------------------------

  const thicknessQuery = useMaterialOptions(
    {
      category,
      layer,
      layerMode,
      materialName: materialName ?? undefined,
      brandName: brandName ?? undefined,
    },
    showThickness &&
      !!materialName &&
      !!brandName
  );

  // -----------------------------------------
  // استخراج گزینه‌های API
  // -----------------------------------------

  const materialNames =
    namesQuery.data?.data?.materialNames ?? [];

  const brandNames = materialName
    ? brandsQuery.data?.data?.brandNames ?? []
    : [];

  const materialColors =
    isLayer2 && materialName
      ? colorsQuery.data?.data?.materialColors ?? []
      : [];
  const materialThicknesses =
  showThickness && materialName && brandName
    ? thicknessQuery.data?.data?.materialThicknesses ?? []
    : [];

  // -----------------------------------------
  // مدیریت وابستگی انتخاب‌های کاربر
  // -----------------------------------------

  const previous = useRef<{
    materialName: string | null;
    brandName: string | null;
  } | null>(null);

  useEffect(() => {
    const current = {
      materialName,
      brandName,
    };

    const prev = previous.current;
    previous.current = current;

    // در اولین رندر، مقادیر اولیه پاک نشوند
    if (!prev) return;

    const clear = (
      field:
        | "brandName"
        | "materialColor"
        | "materialThickness"
    ) => {
      setValue(`${fieldName}.${field}`, null, {
        shouldDirty: true,
        shouldValidate: false,
      });
    };

    // تغییر جنس: پاک‌سازی انتخاب‌های وابسته
    if (prev.materialName !== materialName) {
      clear("brandName");
      clear("materialColor");
      clear("materialThickness");
    }

    // تغییر برند: پاک‌سازی رنگ و ضخامت
    else if (prev.brandName !== brandName) {
      clear("materialThickness");
    }
  }, [
    materialName,
    brandName,
    fieldName,
    setValue,
  ]);

  // -----------------------------------------
  // Render
  // -----------------------------------------
  
  return (
    <div className="grid grid-cols-1 gap-16x md:grid-cols-2 lg:grid-cols-3">

      {/* جنس متریال */}
      <RField
        name={`${fieldName}.materialName`}
        label={`جنس ${layerLabel}`}
        Component={ComboboxById}
        items={toItems(materialNames)}
        isDisabled={Boolean(fixedMaterialName)}
        validate={validators.required}
        portal
      />

      {/* برند متریال */}
      <RField
        name={`${fieldName}.brandName`}
        label={`برند ${layerLabel}`}
        Component={ComboboxById}
        items={toItems(brandNames)}
        validate={validators.required}
        portal
        isDisabled={!materialName}
        />

      {/* رنگ فقط برای لایه دوم */}
      {isLayer2 && materialName !== "پلکسی" && (
        <RField
        name={`${fieldName}.materialColor`}
        label="رنگ لایه دوم"
        Component={ComboboxById}
        items={toItems(materialColors)}
        validate={validators.required}
        portal
        isDisabled={!materialName}
        />
      )}

      {/* ضخامت فقط برای لایه اول دسته‌های مجاز */}
      {showThickness && (
        <RField
        name={`${fieldName}.materialThickness`}
        label="ضخامت فلز لایه اول"
        Component={ComboboxById}
        items={toItems(materialThicknesses)}
        isDisabled={!materialName || !brandName}
        validate={validators.required}
        portal
      />
      )}

    </div>
  );
};

export default MaterialLayerFields;
