"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import Checkbox from "st/components/Form/Checkbox";
import { validators } from "st/constants/validators";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import { pickDefaultItem } from "@/modules/dashboard/pricing/form/pickDefault";
import {
  hasPricingOption,
  nextPricingDefault,
  toPricingComboItems,
  type PricingOptionItem,
} from "@/modules/dashboard/pricing/form/pricingOptionItems";
import type { EdgePunchDto } from "./Edge.types";

import { getMaterialCategoryRule } from "@/modules/dashboard/pricing/form/modules/material/MaterialRules";
import { useEdgeOptions } from "./useEdgeOptions";

type EdgeModuleProps = {
  category: string;
  punches: EdgePunchDto[];
  requiresSecondColor: boolean;
  /** مدل‌های اجرا از کانفیگ اولیه دسته (مثلاً پلاستیک) */
  configImplementationModels?: unknown[];
};

/** نرمال‌سازی مدل‌های اجرا از کانفیگ/options به { value, isDefault } */
const normalizeImplementationModels = (
  values: unknown,
): PricingOptionItem<string>[] => {
  if (!Array.isArray(values)) return [];
  return values
    .map((item) => {
      if (typeof item === "string" || typeof item === "number") {
        return { value: String(item), isDefault: false };
      }
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        const id = record.value ?? record.id ?? record.label;
        if (id == null) return null;
        return {
          value: String(id),
          isDefault: record.isDefault === true,
        };
      }
      return null;
    })
    .filter((item): item is PricingOptionItem<string> => Boolean(item));
};

const EdgeModule = ({
  category,
  punches,
  requiresSecondColor,
  configImplementationModels = [],
}: EdgeModuleProps) => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  // قوانین دسته
  const rule = getMaterialCategoryRule(category);
  const canEdgePunch = rule?.canEdgePunch !== false && punches.length > 0;
  const showEdgeThickness = rule?.showEdgeThickness === true;
  const showImplementationModel =
    rule?.showEdgeImplementationModel === true ||
    category === "Plastic" ||
    configImplementationModels.length > 0;

  // مقادیر انتخاب‌شده
  const brandName = useWatch({
    control,
    name: "modules.edge.brandName",
  });

  const edgeColor = useWatch({
    control,
    name: "modules.edge.edgeColor",
  });

  const secondEdgeColor = useWatch({
    control,
    name: "modules.edge.secondEdgeColor",
  });

  const edgeThickness = useWatch({
    control,
    name: "modules.edge.edgeThickness",
  });

  const edgeSize = useWatch({
    control,
    name: "modules.edge.edgeSize",
  });

  const implementationModel = useWatch({
    control,
    name: "modules.edge.implementationModel",
  });

  const enablePunch = useWatch({
    control,
    name: "modules.edge.enablePunch",
  });

  const punchId = useWatch({
    control,
    name: "modules.edge.punchId",
  });

  // تغییر برند: پاک‌سازی رنگ اول، رنگ دوم و ضخامت
  // مقدار اولیه فقط ثبت می‌شود و باعث پاک‌سازی فرم نمی‌شود.
  const previousBrand = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const currentBrand = brandName ?? null;

    if (previousBrand.current === undefined) {
      previousBrand.current = currentBrand;
      return;
    }

    if (previousBrand.current === currentBrand) return;
    previousBrand.current = currentBrand;

    const dependentFields = [
      "modules.edge.edgeColor",
      "modules.edge.secondEdgeColor",
      "modules.edge.edgeThickness",
      "modules.edge.edgeSize",
      "modules.edge.implementationModel",
    ] as const;

    for (const path of dependentFields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: true,
          shouldValidate: false,
        });
      }
    }

    clearErrors([...dependentFields]);
  }, [brandName, getValues, setValue, clearErrors]);

  // تغییر رنگ اول یا دوم: فقط ضخامت لبه پاک شود.
  // در اولین رندر، مقدارهای موجود حفظ می‌شوند.
  const previousColors = useRef<{
    edgeColor: string | null;
    secondEdgeColor: string | null;
  } | null>(null);

  useEffect(() => {
    const currentColors = {
      edgeColor: edgeColor ?? null,
      secondEdgeColor: requiresSecondColor ? (secondEdgeColor ?? null) : null,
    };

    const previous = previousColors.current;
    previousColors.current = currentColors;
    if (!previous) return;

    if (
      previous.edgeColor === currentColors.edgeColor &&
      previous.secondEdgeColor === currentColors.secondEdgeColor
    )
      return;

    const dependentFields = [
      "modules.edge.edgeThickness",
      "modules.edge.edgeSize",
    ] as const;
    for (const path of dependentFields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: true,
          shouldValidate: false,
        });
      }
    }
    clearErrors(dependentFields);
  }, [
    edgeColor,
    secondEdgeColor,
    requiresSecondColor,
    getValues,
    setValue,
    clearErrors,
  ]);

  // دریافت گزینه‌های لبه از API
  const { data: edgeOptionsResponse, isFetching: isEdgeOptionsFetching } =
    useEdgeOptions({
      category,
      brandName,
      edgeColor,
      edgeColor2: requiresSecondColor ? secondEdgeColor : null,
      edgeThickness:
        showEdgeThickness && edgeThickness ? Number(edgeThickness) : null,
      edgeSize: edgeSize ? Number(edgeSize) : null,
      implementationModel: showImplementationModel ? implementationModel : null,
    });

  const options = edgeOptionsResponse?.data;
  const brandNames = options?.brandNames ?? [];
  const edgeColors = options?.edgeColors ?? [];
  const edgeColors2 = options?.edgeColors2 ?? [];
  const edgeThicknesses = options?.edgeThicknesses ?? [];
  const edgeSizes = options?.edgeSizes ?? [];
  // مدل اجرا از جواب کانفیگ دسته می‌آید؛ edge-cost فقط fallback است
  const implementationModels = (() => {
    const fromConfig = normalizeImplementationModels(
      configImplementationModels,
    );
    if (fromConfig.length > 0) return fromConfig;
    return normalizeImplementationModels(options?.implementationModels);
  })();

  // پاک‌سازی رنگ دوم در صورت عدم نیاز
  useEffect(() => {
    if (requiresSecondColor) return;

    const path = "modules.edge.secondEdgeColor" as const;
    if (getValues(path) != null) {
      setValue(path, null, {
        shouldValidate: false,
        shouldDirty: false,
      });
    }
    clearErrors(path);
  }, [requiresSecondColor, getValues, setValue, clearErrors]);

  // پاک‌سازی ضخامت در دسته‌های غیرمجاز
  useEffect(() => {
    if (showEdgeThickness) return;

    const path = "modules.edge.edgeThickness" as const;
    if (getValues(path) != null) {
      setValue(path, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
    clearErrors(path);
  }, [showEdgeThickness, getValues, setValue, clearErrors]);

  // پاک‌سازی مدل اجرا در دسته‌های غیرمجاز
  useEffect(() => {
    if (showImplementationModel) return;

    const path = "modules.edge.implementationModel" as const;
    if (getValues(path) != null) {
      setValue(path, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
    clearErrors(path);
  }, [showImplementationModel, getValues, setValue, clearErrors]);

  // بررسی اعتبار گزینه‌های انتخاب‌شده
  useEffect(() => {
    if (!options || isEdgeOptionsFetching) return;

    const validateSelection = (
      field:
        | "brandName"
        | "edgeColor"
        | "secondEdgeColor"
        | "edgeThickness"
        | "edgeSize"
        | "implementationModel",
      availableValues: PricingOptionItem[],
    ) => {
      const path = `modules.edge.${field}` as const;
      const currentValue = getValues(path);
      if (currentValue == null || currentValue === "") return;

      if (!hasPricingOption(availableValues, currentValue)) {
        setValue(path, null, {
          shouldDirty: true,
          shouldValidate: false,
        });
        clearErrors(path);
      }
    };

    validateSelection("brandName", options.brandNames);
    validateSelection("edgeColor", options.edgeColors);
    if (requiresSecondColor) {
      validateSelection("secondEdgeColor", options.edgeColors2);
    }
    if (showEdgeThickness) {
      validateSelection("edgeThickness", options.edgeThicknesses);
    }
    validateSelection("edgeSize", options.edgeSizes);
    if (showImplementationModel) {
      validateSelection("implementationModel", implementationModels);
    }
  }, [
    options,
    isEdgeOptionsFetching,
    requiresSecondColor,
    showEdgeThickness,
    showImplementationModel,
    implementationModels,
    getValues,
    setValue,
    clearErrors,
  ]);

  // پیش‌فرض‌های isDefault برای فیلدهای خالی لبه
  useEffect(() => {
    if (!options || isEdgeOptionsFetching) return;

    const applyDefault = (
      field:
        | "brandName"
        | "edgeColor"
        | "secondEdgeColor"
        | "edgeThickness"
        | "edgeSize"
        | "implementationModel",
      items: PricingOptionItem[],
    ) => {
      const path = `modules.edge.${field}` as const;
      const next = nextPricingDefault(getValues(path), items);
      if (!next) return;
      setValue(path, next, {
        shouldDirty: false,
        shouldValidate: false,
      });
    };

    applyDefault("brandName", brandNames);

    if (!category.includes("Iron") && brandName) {
      applyDefault("edgeColor", edgeColors);
    }

    if (requiresSecondColor && brandName) {
      applyDefault("secondEdgeColor", edgeColors2);
    }

    if (
      showEdgeThickness &&
      brandName &&
      (category.includes("Iron") || edgeColor)
    ) {
      applyDefault("edgeThickness", edgeThicknesses);
    }

    // سایز لبه: آهن/استیل بعد از ضخامت؛ بقیه بعد از رنگ
    const isMetal = category.includes("Iron") || category.includes("Steel");
    if (isMetal ? brandName && edgeThickness : brandName && edgeColor) {
      applyDefault("edgeSize", edgeSizes);
    }

    if (showImplementationModel) {
      applyDefault("implementationModel", implementationModels);
    }
  }, [
    options,
    isEdgeOptionsFetching,
    brandNames,
    edgeColors,
    edgeColors2,
    edgeThicknesses,
    edgeSizes,
    implementationModels,
    brandName,
    edgeColor,
    edgeThickness,
    requiresSecondColor,
    showEdgeThickness,
    showImplementationModel,
    category,
    getValues,
    setValue,
  ]);

  // مدیریت پانچ لبه
  useEffect(() => {
    const enablePath = "modules.edge.enablePunch" as const;
    const punchPath = "modules.edge.punchId" as const;

    if (!canEdgePunch) {
      if (getValues(enablePath)) {
        setValue(enablePath, false, {
          shouldValidate: false,
          shouldDirty: false,
        });
      }
      if (getValues(punchPath) != null) {
        setValue(punchPath, null, {
          shouldValidate: false,
          shouldDirty: false,
        });
      }
      clearErrors(punchPath);
      return;
    }

    if (!enablePunch) {
      if (getValues(punchPath) != null) {
        setValue(punchPath, null, {
          shouldValidate: false,
          shouldDirty: false,
        });
      }
      clearErrors(punchPath);
      return;
    }

    const isValid = punches.some((item) => String(item.id) === String(punchId));
    if (isValid) return;

    const defaultPunch = pickDefaultItem(punches);
    const nextPunchId = defaultPunch ? String(defaultPunch.id) : null;

    if (punchId !== nextPunchId) {
      setValue(punchPath, nextPunchId, {
        shouldValidate: false,
        shouldDirty: false,
      });
    }
  }, [
    canEdgePunch,
    enablePunch,
    punchId,
    punches,
    getValues,
    setValue,
    clearErrors,
  ]);

  const punchItems = punches.map((item) => ({
    id: String(item.id),
    label: `${item.edgePunchTitle} - ${item.edgePunchModel}`,
    isDefault: item.isDefault,
  }));

  return (
    <div className="gap-16x flex flex-col">
      <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
        {/* برند لبه */}
        <RField
          name="modules.edge.brandName"
          label="برند لبه"
          Component={ComboboxById}
          items={toPricingComboItems(brandNames)}
          validate={validators.required}
          portal
          size="sm"
        />

        {/* رنگ اول لبه: برای دسته‌های آهن نمایش داده نمی‌شود */}
        {!category.includes("Iron") && (
          <RField
            name="modules.edge.edgeColor"
            label={requiresSecondColor ? "رنگ اول لبه" : "رنگ لبه"}
            Component={ComboboxById}
            items={toPricingComboItems(edgeColors)}
            validate={validators.required}
            isDisabled={brandName === null || edgeColors.length === 0}
            portal
            size="sm"
          />
        )}

        {/* رنگ دوم لبه */}
        {requiresSecondColor && (
          <RField
            name="modules.edge.secondEdgeColor"
            label="رنگ دوم لبه"
            Component={ComboboxById}
            items={toPricingComboItems(edgeColors2)}
            validate={validators.required}
            isDisabled={brandName === null || edgeColors2.length === 0}
            portal
            size="sm"
          />
        )}

        {/* ضخامت لبه */}
        {showEdgeThickness && (
          <RField
            name="modules.edge.edgeThickness"
            label="ضخامت لبه"
            Component={ComboboxById}
            items={toPricingComboItems(edgeThicknesses)}
            validate={validators.required}
            portal
            size="sm"
            isDisabled={
              brandName === null ||
              edgeThicknesses.length === 0 ||
              (!category.includes("Iron") && edgeColor === null)
            }
          />
        )}

        {/* سایز لبه */}
        <RField
          name="modules.edge.edgeSize"
          label="سایز لبه"
          Component={ComboboxById}
          items={toPricingComboItems(edgeSizes)}
          validate={validators.required}
          portal
          size="sm"
          isDisabled={
            (!category.includes("Iron") && edgeColor === null) ||
            edgeSizes.length === 0 ||
            ((category.includes("Iron") || category.includes("Steel")) &&
              edgeThickness === null)
          }
        />

        {/* مدل اجرای لبه — پلاستیک / وقتی API مدل برمی‌گرداند */}
        {showImplementationModel && (
          <RField
            name="modules.edge.implementationModel"
            label="مدل اجرای لبه"
            Component={ComboboxById}
            items={toPricingComboItems(implementationModels)}
            validate={validators.required}
            portal
            size="sm"
            isDisabled={implementationModels.length === 0}
          />
        )}
      </div>

      {/* فعال‌سازی پانچ لبه */}
      {canEdgePunch && (
        <div className="gap-8x flex flex-col">
          <RField
            name="modules.edge.enablePunch"
            label="آیا نیاز به پانچ لبه دارید؟"
            Component={Checkbox}
          />
          {enablePunch && (
            <RField
              name="modules.edge.punchId"
              label="نوع پانچ لبه"
              Component={ComboboxById}
              items={punchItems}
              validate={validators.required}
              portal
            />
          )}
        </div>
      )}
    </div>
  );
};

export default EdgeModule;
