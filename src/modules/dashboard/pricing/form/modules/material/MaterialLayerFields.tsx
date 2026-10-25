
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import Checkbox from "st/components/Form/Checkbox";
import { validators } from "st/constants/validators";

import type {
  LayerMode,
  PricingFormValues,
  PunchOption,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import type { MaterialLayer } from "./Material.types";
import { useMaterialOptions } from "./useMaterialOptions";
import { getMaterialCategoryRule } from "./MaterialRules";

type Props = {
  category: string;
  layer: Exclude<MaterialLayer, "pvc">;
  layerMode: LayerMode;
  fixedMaterialName?: string;
  punches: PunchOption[];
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
  punches,
}: Props) => {
  const {
    control,
    getValues,
    setValue,
    clearErrors,
  } = useFormContext<PricingFormValues>();

  // -----------------------------------------
  // مسیر فیلدها
  // -----------------------------------------

  const layerPath =
  `modules.material.${layer}` as const;
  
  const fieldName =
  `${layerPath}.material` as const;
  
  const materialNamePath =
  `${fieldName}.materialName` as const;
  
  const enablePunchPath =
  `${layerPath}.enablePunch` as const;
  
  const punchIdPath =
  `${layerPath}.punchId` as const;
  
  const isLayer2 = layer === "layer2";
  
  const layerLabel = isLayer2
  ? "لایه دوم"
  : "لایه اول";
  // -----------------------------------------
  // قوانین دسته
  // -----------------------------------------
  
  const rule = getMaterialCategoryRule(category);
  
  const showThickness =
  (layer === "layer1" &&
    rule?.showLayer1Thickness === true) ||
    (layer === "layer2" &&
      rule?.showLayer2Thickness === true);
      
      // -----------------------------------------
      // مقادیر انتخاب‌شده
      // -----------------------------------------
      
      const selection = useWatch({
        control,
        name: fieldName,
      });
      
      const materialName =
      selection?.materialName ?? null;
      
      const brandName =
      selection?.brandName ?? null;
      const materialColor = 
      selection?.materialColor ?? null;

      const enablePunch = useWatch({
        control,
        name: enablePunchPath,
      });
      
      const isPunchEnabled = enablePunch === true;
      
      // -----------------------------------------
      // فیلتر پانچ بر اساس جنس متریال
      // -----------------------------------------
      
      const availablePunches = useMemo(() => {
        if (!materialName) return [];
        
        return punches.filter(
          (punch) =>
            punch.materialName === materialName
        );
      }, [punches, materialName]);
      
      // امکان پانچ بر اساس دسته و جنس
      const canMaterialPunch =
      rule != null &&
      rule.canMaterialPunch !== false &&
      availablePunches.length > 0;
      
      const punchItems = useMemo(
        () =>
          availablePunches.map((punch) => ({
        id: String(punch.id),
        label: punch.punchModel,
      })),
    [availablePunches]
  );

  // -----------------------------------------
  // اعمال جنس ثابت
  // -----------------------------------------
  
  useEffect(() => {
    if (!fixedMaterialName) return;
    
    if (
      getValues(materialNamePath) !==
      fixedMaterialName
    ) {
      setValue(
        materialNamePath,
        fixedMaterialName,
        {
          shouldValidate: true,
          shouldDirty: false,
        }
      );
    }
  }, [
    fixedMaterialName,
    materialNamePath,
    getValues,
    setValue,
  ]);
  
  // -----------------------------------------
  // پاک‌سازی فیلدهای غیرمجاز
  // -----------------------------------------
  const showColor =
    !!materialName &&
    materialName !== "پلکسی" &&
    materialName !== "آهن";
  
  useEffect(() => {
    const colorPath =
    `${fieldName}.materialColor` as const;
    
    const thicknessPath =
    `${fieldName}.materialThickness` as const;
    
    // رنگ پلکسی در Payload ثابت است
    // پاک‌سازی رنگ برای متریال‌هایی که رنگ ندارند
    if (!showColor && getValues(colorPath) != null) {
      setValue(colorPath, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
    
    // پاک‌سازی ضخامت غیرمجاز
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
    materialName,
    showThickness,
    fieldName,
    getValues,
    setValue,
    showColor,
  ]);

  // -----------------------------------------
  // دریافت جنس‌ها
  // -----------------------------------------

  const namesQuery = useMaterialOptions({
    category,
    layer,
    layerMode,
  });

  // -----------------------------------------
  // دریافت برندها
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
  // دریافت رنگ‌ها
  // -----------------------------------------


  const colorsQuery = useMaterialOptions(
    {
      category,
      layer,
      layerMode,
      materialName: materialName ?? undefined,
      brandName: brandName ?? undefined,
    },
    showColor
  );

  // -----------------------------------------
  // دریافت ضخامت‌ها
  // -----------------------------------------

  const thicknessQuery = useMaterialOptions(
    {
      category,
      layer,
      layerMode,
      materialName: materialName ?? undefined,
      brandName: brandName ?? undefined,
      materialColor: materialColor ?? undefined,
    },
    showThickness &&
      !!materialName &&
      !!brandName &&
      (!!materialColor || materialName === "آهن")
  );

  // -----------------------------------------
  // استخراج گزینه‌های API
  // -----------------------------------------

  const materialNames =
    namesQuery.data?.data?.materialNames ?? [];

  const brandNames = materialName
    ? brandsQuery.data?.data?.brandNames ?? []
    : [];

  const materialColors = showColor
    ? colorsQuery.data?.data?.materialColors ?? []
    : [];

  const materialThicknesses =
    showThickness && materialName && brandName
      ? thicknessQuery.data?.data?.materialThicknesses ?? []
      : [];

  // -----------------------------------------
  // مدیریت وابستگی انتخاب‌ها
  // -----------------------------------------

  const previous = useRef<{
    materialName: string | null;
    brandName: string | null;
    materialColor: string | null;
  } | null>(null);

  useEffect(() => {
    const current = {
      materialName,
      brandName,
      materialColor,
    };

    const prev = previous.current;
    previous.current = current;

    // در اولین رندر چیزی پاک نشود
    if (!prev) return;

    const clear = (
      field:
        | "brandName"
        | "materialColor"
        | "materialThickness"
    ) => {
      const path = `${fieldName}.${field}` as const;

      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: true,
          shouldValidate: false,
        });
      }
    };

    // تغییر جنس متریال
    if (prev.materialName !== materialName) {
      clear("brandName");
      clear("materialColor");
      clear("materialThickness");
    }

    // تغییر برند
    else if (prev.brandName !== brandName) {
      clear("materialColor");
      clear("materialThickness");
    }

    // تغییر رنگ
    else if (prev.materialColor !== materialColor) {
      clear("materialThickness");
    }
  }, [
    materialName,
    brandName,
    materialColor,
    fieldName,
    getValues,
    setValue,
  ]);


  // -----------------------------------------
  // مدیریت پانچ هر لایه
  // -----------------------------------------

  useEffect(() => {
    const currentPunchId =
      getValues(punchIdPath);

    // پانچ مجاز نیست یا گزینه‌ای برای جنس وجود ندارد
    if (!canMaterialPunch) {
      if (getValues(enablePunchPath)) {
        setValue(enablePunchPath, false, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }

      if (currentPunchId != null) {
        setValue(punchIdPath, null, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }

      clearErrors(punchIdPath);
      return;
    }

    // کاربر پانچ را غیرفعال کرده
    if (!isPunchEnabled) {
      if (currentPunchId != null) {
        setValue(punchIdPath, null, {
          shouldDirty: true,
          shouldValidate: false,
        });
      }

      clearErrors(punchIdPath);
      return;
    }

    // بررسی اعتبار پانچ انتخاب‌شده برای جنس فعلی
    const isValid = availablePunches.some(
      (punch) =>
        String(punch.id) === currentPunchId
    );

    if (isValid) return;

    // پانچ قبلی نامعتبر است؛ انتخاب پیش‌فرض جنس جدید
    const defaultPunch = availablePunches.find(
      (punch) => punch.isDefault
    );

    const nextPunchId = defaultPunch
      ? String(defaultPunch.id)
      : null;

    if (currentPunchId !== nextPunchId) {
      setValue(
        punchIdPath,
        nextPunchId,
        {
          shouldDirty: false,
          shouldValidate: true,
        }
      );
    }
  }, [
    canMaterialPunch,
    isPunchEnabled,
    availablePunches,
    enablePunchPath,
    punchIdPath,
    getValues,
    setValue,
    clearErrors,
  ]);

  // -----------------------------------------
  // Render
  // -----------------------------------------

  const isMetal =
    materialName === "آهن" ||
    materialName === "استیل";
  
  const isKhash = selection?.materialColor?.includes("خش");

  return (
    <div className="flex flex-col gap-24x">
      <div className="grid grid-cols-1 gap-16x md:grid-cols-2 ">

        {/* جنس متریال */}
        <RField
          name={`${fieldName}.materialName`}
          label={`جنس ${layerLabel}`}
          Component={ComboboxById}
          items={toItems(materialNames)}
          isDisabled={Boolean(fixedMaterialName)}
          validate={validators.required}
          size="sm"
          portal
        />

        {/* برند متریال */}
        <RField
          name={`${fieldName}.brandName`}
          label={`برند ${
            materialName || layerLabel
          }`}
          Component={ComboboxById}
          items={toItems(brandNames)}
          validate={validators.required}
          size="sm"
          portal
          isDisabled={!materialName || brandNames.length === 0}
          />

        {/* رنگ متریال */}
        {showColor && (
          <RField
            name={`${fieldName}.materialColor`}
            label={`رنگ ${
              materialName || layerLabel
            }`}
            Component={ComboboxById}
            items={toItems(materialColors)}
            validate={validators.required}
            size="sm"
            portal
            isDisabled={!materialName || materialColors.length === 0}
          />
        )}

        {/* ضخامت متریال */}
        {showThickness && (
          <RField
            name={`${fieldName}.materialThickness`}
            label={`ضخامت ${
              isMetal ? materialName : layerLabel
            }`}
            Component={ComboboxById}
            items={toItems(materialThicknesses)}
            isDisabled={
              !materialName || !brandName || materialThicknesses.length === 0 || (materialName !== "آهن" && !materialColor)
            }
            validate={validators.required}
            size="sm"
            portal
          />
        )}

      </div>
      {/*حالت خش*/}
      {isKhash && (
        <div className="flex flex-col gap-24x">
          <RField
            name={`${layerPath}.khash`}
            label={`جهت خش‌ها یکپارچه باشد`}
            Component={Checkbox}
            size="sm"
          />
        </div>
      )}
      {/* پانچ مستقل هر لایه */}
      {canMaterialPunch && (
        <div className="flex flex-col gap-24x">

          {/* فعال‌سازی پانچ */}
          <RField
            name={enablePunchPath}
            label={`آیا نیاز به پانچ ${
              materialName || layerLabel
            } دارید؟`}
            Component={Checkbox}
          />

          {/* نوع پانچ */}
          {isPunchEnabled && (
            <RField
              name={punchIdPath}
              label={`نوع پانچ ${
                materialName || layerLabel
              }`}
              Component={ComboboxById}
              items={punchItems}
              validate={validators.required}
              size="sm"
              portal
            />
          )}

        </div>
      )}
    </div>
  );
};

export default MaterialLayerFields;
