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

import { pickDefaultItemOrFirst } from "@/modules/dashboard/pricing/form/pickDefault";

import type { MaterialLayer } from "./Material.types";
import {
  nextMaterialDefault,
  toMaterialComboItems,
} from "./materialOptionItems";
import { useMaterialOptions } from "./useMaterialOptions";
import { getMaterialCategoryRule } from "./MaterialRules";

type Props = {
  category: string;
  layer: Exclude<MaterialLayer, "pvc">;
  layerMode: LayerMode;
  fixedMaterialName?: string;
  defaultMaterialName?: string | null;
  punches: PunchOption[];
  hideMaterialName?: boolean;
};

const MaterialLayerFields = ({
  category,
  layer,
  layerMode,
  fixedMaterialName,
  defaultMaterialName = null,
  punches,
  hideMaterialName,
}: Props) => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  // -----------------------------------------
  // مسیر فیلدها
  // -----------------------------------------

  const layerPath = `modules.material.${layer}` as const;

  const fieldName = `${layerPath}.material` as const;

  const materialNamePath = `${fieldName}.materialName` as const;

  const enablePunchPath = `${layerPath}.enablePunch` as const;

  const punchIdPath = `${layerPath}.punchId` as const;

  const isLayer2 = layer === "layer2";

  const layerLabel = isLayer2 ? "لایه دوم" : "لایه اول";
  // -----------------------------------------
  // قوانین دسته
  // -----------------------------------------

  const rule = getMaterialCategoryRule(category);

  const showThickness =
    (layer === "layer1" && rule?.showLayer1Thickness === true) ||
    (layer === "layer2" && rule?.showLayer2Thickness === true);

  // -----------------------------------------
  // مقادیر انتخاب‌شده
  // -----------------------------------------

  const selection = useWatch({
    control,
    name: fieldName,
  });

  const materialName = selection?.materialName ?? null;
  const brandName = selection?.brandName ?? null;
  const materialColor = selection?.materialColor ?? null;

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

    return punches.filter((punch) => punch.materialName === materialName);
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
        isDefault: punch.isDefault,
      })),
    [availablePunches],
  );

  // -----------------------------------------
  // اعمال جنس ثابت
  // -----------------------------------------

  useEffect(() => {
    if (!fixedMaterialName) return;

    if (getValues(materialNamePath) !== fixedMaterialName) {
      setValue(materialNamePath, fixedMaterialName, {
        shouldValidate: true,
        shouldDirty: false,
      });
    }
  }, [fixedMaterialName, materialNamePath, getValues, setValue]);

  // -----------------------------------------
  // پاک‌سازی فیلدهای غیرمجاز
  // -----------------------------------------
  const showColor =
    !!materialName && materialName !== "پلکسی" && materialName !== "آهن";

  useEffect(() => {
    const colorPath = `${fieldName}.materialColor` as const;

    const thicknessPath = `${fieldName}.materialThickness` as const;

    // رنگ پلکسی در Payload ثابت است
    // پاک‌سازی رنگ برای متریال‌هایی که رنگ ندارند
    if (!showColor && getValues(colorPath) != null) {
      setValue(colorPath, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    // پاک‌سازی ضخامت غیرمجاز
    if (!showThickness && getValues(thicknessPath) != null) {
      setValue(thicknessPath, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [materialName, showThickness, fieldName, getValues, setValue, showColor]);

  // -----------------------------------------
  // دریافت جنس‌ها
  // -----------------------------------------

  const namesQuery = useMaterialOptions(
    { category, layer, layerMode },
    !hideMaterialName,
  );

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
    !!materialName,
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
    showColor,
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
      (!!materialColor || materialName === "آهن"),
  );

  // -----------------------------------------
  // استخراج گزینه‌های API
  // -----------------------------------------

  const materialNames = namesQuery.data?.data?.materialNames ?? [];

  const brandNames = materialName
    ? (brandsQuery.data?.data?.brandNames ?? [])
    : [];

  const materialColors = showColor
    ? (colorsQuery.data?.data?.materialColors ?? [])
    : [];

  const materialThicknesses =
    showThickness && materialName && brandName
      ? (thicknessQuery.data?.data?.materialThicknesses ?? [])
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
      field: "brandName" | "materialColor" | "materialThickness",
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
  }, [materialName, brandName, materialColor, fieldName, getValues, setValue]);

  // -----------------------------------------
  // پیش‌فرض‌های isDefault برای فیلدهای خالی
  // -----------------------------------------

  useEffect(() => {
    if (fixedMaterialName || hideMaterialName) return;
    if (!materialNames.length) return;

    const next = nextMaterialDefault(
      getValues(materialNamePath),
      materialNames,
      defaultMaterialName,
    );
    if (!next) return;

    setValue(materialNamePath, next, {
      shouldValidate: false,
      shouldDirty: false,
    });
  }, [
    fixedMaterialName,
    hideMaterialName,
    defaultMaterialName,
    materialNames,
    materialNamePath,
    getValues,
    setValue,
  ]);

  useEffect(() => {
    if (!materialName || !brandNames.length) return;

    const path = `${fieldName}.brandName` as const;
    const next = nextMaterialDefault(getValues(path), brandNames);
    if (!next) return;

    setValue(path, next, {
      shouldValidate: false,
      shouldDirty: false,
    });
  }, [materialName, brandNames, fieldName, getValues, setValue]);

  useEffect(() => {
    if (!showColor || !materialName || !brandName || !materialColors.length) {
      return;
    }

    const path = `${fieldName}.materialColor` as const;
    const next = nextMaterialDefault(getValues(path), materialColors);
    if (!next) return;

    setValue(path, next, {
      shouldValidate: false,
      shouldDirty: false,
    });
  }, [
    showColor,
    materialName,
    brandName,
    materialColors,
    fieldName,
    getValues,
    setValue,
  ]);

  useEffect(() => {
    if (
      !showThickness ||
      !materialName ||
      !brandName ||
      !materialThicknesses.length
    ) {
      return;
    }
    if (showColor && !materialColor) return;

    const path = `${fieldName}.materialThickness` as const;
    const next = nextMaterialDefault(getValues(path), materialThicknesses);
    if (!next) return;

    setValue(path, next, {
      shouldValidate: false,
      shouldDirty: false,
    });
  }, [
    showThickness,
    showColor,
    materialName,
    brandName,
    materialColor,
    materialThicknesses,
    fieldName,
    getValues,
    setValue,
  ]);

  // -----------------------------------------
  // مدیریت پانچ هر لایه
  // -----------------------------------------

  const previousPunchMaterial = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const currentPunchId = getValues(punchIdPath);
    const materialChanged =
      previousPunchMaterial.current !== undefined &&
      previousPunchMaterial.current !== materialName;
    previousPunchMaterial.current = materialName ?? null;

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
      (punch) => String(punch.id) === currentPunchId,
    );

    if (isValid) return;

    // مقدار ذخیره‌شده حفظ شود؛ پیش‌فرض فقط برای فیلد خالی یا بعد از تغییر جنس
    if (!materialChanged && currentPunchId != null && currentPunchId !== "") {
      return;
    }

    // پانچ قبلی نامعتبر است؛ انتخاب پیش‌فرض جنس جدید
    const defaultPunch = pickDefaultItemOrFirst(availablePunches);
    const nextPunchId = defaultPunch ? String(defaultPunch.id) : null;

    if (currentPunchId !== nextPunchId) {
      setValue(punchIdPath, nextPunchId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [
    canMaterialPunch,
    isPunchEnabled,
    availablePunches,
    materialName,
    enablePunchPath,
    punchIdPath,
    getValues,
    setValue,
    clearErrors,
  ]);

  // -----------------------------------------
  // Render
  // -----------------------------------------

  const isMetal = materialName === "آهن" || materialName === "استیل";

  const isDoubleCut = category === "Cut" && layerMode === "Double";
  const materialLabel =
    isDoubleCut && materialName
      ? `${materialName} ${layerLabel}`
      : materialName || layerLabel;

  const isKhash =
    selection?.materialColor?.includes("خش") && category !== "Cut";

  return (
    <div className="gap-24x flex flex-col">
      <div className="gap-16x grid grid-cols-1 md:grid-cols-2 ">
        {/* جنس متریال */}
        {!hideMaterialName && (
          <RField
            name={`${fieldName}.materialName`}
            label={`جنس ${layerLabel}`}
            Component={ComboboxById}
            items={toMaterialComboItems(materialNames)}
            isDisabled={Boolean(fixedMaterialName)}
            validate={validators.required}
            size="sm"
            portal
          />
        )}

        {/* برند متریال */}
        <RField
          name={`${fieldName}.brandName`}
          label={`${materialName === "استیل" ? "گرید " : "برند"} ${materialLabel}`}
          Component={ComboboxById}
          items={toMaterialComboItems(brandNames)}
          validate={validators.required}
          size="sm"
          className={!showThickness && category === "Cut" ? "col-span-2" : ""}
          portal
          isDisabled={!materialName || brandNames.length === 0}
        />

        {/* رنگ متریال */}
        {showColor && (
          <RField
            name={`${fieldName}.materialColor`}
            label={`رنگ ${materialLabel}`}
            Component={ComboboxById}
            items={toMaterialComboItems(materialColors)}
            validate={validators.required}
            size="sm"
            portal
            isDisabled={!materialName || materialColors.length === 0}
          />
        )}

        {/* ضخامت متریال */}
        {showThickness && materialThicknesses.length > 0 && (
          <RField
            name={`${fieldName}.materialThickness`}
            label={`ضخامت ${isDoubleCut ? materialLabel : isMetal ? materialName : layerLabel}`}
            Component={ComboboxById}
            items={toMaterialComboItems(materialThicknesses)}
            isDisabled={
              !materialName ||
              !brandName ||
              materialThicknesses.length === 0 ||
              (showColor && !materialColor)
            }
            validate={validators.required}
            size="sm"
            portal
          />
        )}
      </div>
      {/*حالت خش*/}
      {isKhash && (
        <div className="gap-24x flex flex-col">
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
        <div className="gap-24x flex flex-col">
          {/* فعال‌سازی پانچ */}
          <RField
            name={enablePunchPath}
            label={`آیا نیاز به پانچ ${materialLabel} دارید؟`}
            Component={Checkbox}
          />

          {/* نوع پانچ */}
          {isPunchEnabled && (
            <RField
              name={punchIdPath}
              label={`نوع پانچ ${materialLabel}`}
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
