"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { validators } from "st/constants/validators";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import { pickDefaultItem } from "@/modules/dashboard/pricing/form/pickDefault";
import {
  nextPricingDefault,
  toPricingComboItems,
} from "@/modules/dashboard/pricing/form/pricingOptionItems";
import { useMetalBaseOptions } from "./useMetalBaseOptions";

const METAL_BASE_CATEGORIES = [
  "SimpleIron",
  "RingIron",
  "VacuumIronRing",
  "SimpleSteel",
  "RingSteel",
  "VacuumSteelRing",
];

const MetalBaseModule = () => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const enabled = useWatch({
    control,
    name: "modules.metalBase.enabled",
  });

  const doughyEnabled = useWatch({
    control,
    name: "modules.metalBase.doughy.enabled",
  });

  const doughyBrandName = useWatch({
    control,
    name: "modules.metalBase.doughy.brandName",
  });
  const doughyThickness = useWatch({
    control,
    name: "modules.metalBase.doughy.thickness",
  });
  const doubleEdgeRingEnabled = useWatch({
    control,
    name: "modules.metalBase.doubleEdgeRing.enabled",
  });

  const metalPlasticEnabled = useWatch({
    control,
    name: "modules.metalBase.metalPlastic.enabled",
  });

  const metalPlasticBrandName = useWatch({
    control,
    name: "modules.metalBase.metalPlastic.brandName",
  });

  const metalPlasticEdgeColor = useWatch({
    control,
    name: "modules.metalBase.metalPlastic.edgeColor",
  });

  const category = boardType?.id ?? "";

  const canUseMetalBase = METAL_BASE_CATEGORIES.includes(category);

  const isMetalBaseEnabled = canUseMetalBase && enabled === true;

  const isDoughyEnabled = canUseMetalBase && doughyEnabled === true;
  const canUseMetalPlastic = canUseMetalBase;

  const isMetalPlasticEnabled =
    canUseMetalPlastic && metalPlasticEnabled === true;

  // -----------------------------------------
  // دریافت گزینه‌ها از API
  // -----------------------------------------

  const { data } = useMetalBaseOptions({
    category,
    doughyBrandName: isDoughyEnabled ? doughyBrandName : null,
    enabled: category.includes("Iron") || category.includes("Steel"),
    metalPlasticBrandName: isMetalPlasticEnabled ? metalPlasticBrandName : null,
    metalPlasticEdgeColor: isMetalPlasticEnabled ? metalPlasticEdgeColor : null,
  });

  const options = data?.data;
  const baseItems = (options?.bases ?? []).map((item) => ({
    id: item.baseType,
    label: item.baseType,
    isDefault: item.isDefault,
  }));

  const baseHeightItems = (options?.baseHeights ?? []).map((item) => ({
    id: String(item.height),
    label: String(item.height),
    isDefault: item.isDefault,
  }));

  const doughyBrandNames = options?.doughyBrandNames ?? [];
  const doughyBrandItems = toPricingComboItems(doughyBrandNames);

  const doughyThicknesses =
    isDoughyEnabled && doughyBrandName
      ? (options?.doughyMaterialThicknesses ?? [])
      : [];
  const doughyThicknessItems = toPricingComboItems(doughyThicknesses);

  const doughyMarginItems = (options?.doughyMargins ?? []).map((item) => ({
    id: String(item.margin),
    label: String(item.margin),
    isDefault: item.isDefault,
  }));
  const isRingCategory = category === "RingIron" || category === "RingSteel";
  const canUseDoubleEdgeRing = isRingCategory && options?.hasDoubleEdgeRing;

  const isDoubleEdgeRingEnabled =
    canUseDoubleEdgeRing && doubleEdgeRingEnabled === true;

  const secondEdgeSizeItems = (options?.secondEdgeSizes ?? []).map((item) => ({
    id: String(item.edgeSize),
    label: String(item.edgeSize),
    isDefault: item.isDefault,
  }));

  const metalPlasticBrandNames = options?.metalPlasticBrandNames ?? [];
  const metalPlasticBrandItems = toPricingComboItems(metalPlasticBrandNames);

  const metalPlasticColors = metalPlasticBrandName
    ? (options?.metalPlasticEdgeColors ?? [])
    : [];
  const metalPlasticColorItems = toPricingComboItems(metalPlasticColors);

  const metalPlasticSizes =
    metalPlasticBrandName && metalPlasticEdgeColor
      ? (options?.metalPlasticEdgeSizes ?? [])
      : [];
  const metalPlasticSizeItems = toPricingComboItems(metalPlasticSizes);
  // -----------------------------------------
  // پاک‌سازی پایه هنگام غیرفعال‌شدن
  // -----------------------------------------

  useEffect(() => {
    if (isMetalBaseEnabled) return;

    const fields = [
      "modules.metalBase.baseType",
      "modules.metalBase.baseHeight",
    ] as const;

    for (const path of fields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    }

    clearErrors([...fields]);
  }, [isMetalBaseEnabled, getValues, setValue, clearErrors]);

  // -----------------------------------------
  // پاک‌سازی دوغی هنگام غیرفعال‌شدن
  // -----------------------------------------

  useEffect(() => {
    if (isDoughyEnabled) return;

    const fields = [
      "modules.metalBase.doughy.brandName",
      "modules.metalBase.doughy.thickness",
      "modules.metalBase.doughy.margin",
    ] as const;

    for (const path of fields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    }

    clearErrors([...fields]);
  }, [isDoughyEnabled, getValues, setValue, clearErrors]);

  // -----------------------------------------
  // تغییر به دسته غیرمجاز
  // -----------------------------------------

  useEffect(() => {
    if (canUseMetalBase) return;

    if (getValues("modules.metalBase.enabled")) {
      setValue("modules.metalBase.enabled", false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    if (getValues("modules.metalBase.doughy.enabled")) {
      setValue("modules.metalBase.doughy.enabled", false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors("modules.metalBase");
  }, [canUseMetalBase, getValues, setValue, clearErrors]);

  // -----------------------------------------
  // تغییر برند دوغی => پاک‌شدن ضخامت
  // -----------------------------------------

  const previousDoughyBrand = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const currentBrand = doughyBrandName ?? null;

    if (previousDoughyBrand.current === undefined) {
      previousDoughyBrand.current = currentBrand;
      return;
    }

    if (previousDoughyBrand.current === currentBrand) {
      return;
    }

    previousDoughyBrand.current = currentBrand;

    if (getValues("modules.metalBase.doughy.thickness") != null) {
      setValue("modules.metalBase.doughy.thickness", null, {
        shouldDirty: true,
        shouldValidate: false,
      });
    }

    clearErrors("modules.metalBase.doughy.thickness");
  }, [doughyBrandName, getValues, setValue, clearErrors]);

  // -----------------------------------------
  // پاک‌سازی دوغی هنگام غیرفعال‌شدن
  // -----------------------------------------
  useEffect(() => {
    if (isDoubleEdgeRingEnabled) return;
    // تا وقتی گزینه‌ها هنوز نرسیده‌اند، تیک را پاک نکن
    if (isRingCategory && !options) return;

    const enabledPath = "modules.metalBase.doubleEdgeRing.enabled" as const;

    const sizePath = "modules.metalBase.doubleEdgeRing.edgeSize" as const;

    if (getValues(enabledPath)) {
      setValue(enabledPath, false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    if (getValues(sizePath) != null) {
      setValue(sizePath, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors([enabledPath, sizePath]);
  }, [
    isDoubleEdgeRingEnabled,
    isRingCategory,
    options,
    getValues,
    setValue,
    clearErrors,
  ]);
  // -----------------------------------------
  // مقداردهی پیش‌فرض نوع و ارتفاع پایه
  // -----------------------------------------

  useEffect(() => {
    if (!isMetalBaseEnabled || !options) return;

    const currentBaseType = getValues("modules.metalBase.baseType");

    if (currentBaseType == null) {
      const defaultBaseType =
        options.defaultBaseType ??
        pickDefaultItem(options.bases)?.baseType ??
        null;

      if (
        defaultBaseType &&
        options.bases.some((item) => item.baseType === defaultBaseType)
      ) {
        setValue("modules.metalBase.baseType", defaultBaseType, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    }

    const currentBaseHeight = getValues("modules.metalBase.baseHeight");

    if (currentBaseHeight == null) {
      const defaultBaseHeight =
        options.defaultBaseHeight ??
        pickDefaultItem(options.baseHeights)?.height ??
        null;

      if (defaultBaseHeight != null) {
        setValue("modules.metalBase.baseHeight", String(defaultBaseHeight), {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    }
  }, [isMetalBaseEnabled, options, getValues, setValue]);

  // -----------------------------------------
  // مقدار پیش‌فرض حاشیه دوغی
  // -----------------------------------------

  useEffect(() => {
    if (!isDoughyEnabled || !options) return;

    const currentMargin = getValues("modules.metalBase.doughy.margin");

    if (currentMargin != null) return;

    const defaultMargin =
      options.defaultDoughyMargin ??
      pickDefaultItem(options.doughyMargins)?.margin ??
      null;

    if (
      defaultMargin != null &&
      options.doughyMargins.some((item) => item.margin === defaultMargin)
    ) {
      setValue("modules.metalBase.doughy.margin", String(defaultMargin), {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [isDoughyEnabled, options, getValues, setValue]);
  // -----------------------------------------
  // مقدار پیش‌فرض سایز رینگی دو لبه
  // -----------------------------------------
  useEffect(() => {
    if (!isDoubleEdgeRingEnabled || !options) return;

    const path = "modules.metalBase.doubleEdgeRing.edgeSize" as const;

    if (getValues(path) != null) return;

    const defaultSize =
      options.defaultSecondEdgeSize ??
      pickDefaultItem(options.secondEdgeSizes)?.edgeSize ??
      null;

    if (
      defaultSize != null &&
      options.secondEdgeSizes.some((item) => item.edgeSize === defaultSize)
    ) {
      setValue(path, String(defaultSize), {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [isDoubleEdgeRingEnabled, options, getValues, setValue]);

  const previousMetalPlasticBrand = useRef<string | null | undefined>(
    undefined,
  );

  const previousMetalPlasticColor = useRef<string | null | undefined>(
    undefined,
  );

  // تغییر برند => پاک‌سازی رنگ و اندازه
  useEffect(() => {
    const current = metalPlasticBrandName ?? null;

    if (previousMetalPlasticBrand.current === undefined) {
      previousMetalPlasticBrand.current = current;
      return;
    }

    if (previousMetalPlasticBrand.current === current) return;

    previousMetalPlasticBrand.current = current;

    setValue("modules.metalBase.metalPlastic.edgeColor", null, {
      shouldDirty: true,
      shouldValidate: false,
    });

    setValue("modules.metalBase.metalPlastic.edgeSize", null, {
      shouldDirty: true,
      shouldValidate: false,
    });

    clearErrors([
      "modules.metalBase.metalPlastic.edgeColor",
      "modules.metalBase.metalPlastic.edgeSize",
    ]);
  }, [metalPlasticBrandName, setValue, clearErrors]);
  //=============================
  // آهن/پلاست
  //=============================
  // تغییر رنگ => پاک‌سازی اندازه
  useEffect(() => {
    const current = metalPlasticEdgeColor ?? null;

    if (previousMetalPlasticColor.current === undefined) {
      previousMetalPlasticColor.current = current;
      return;
    }

    if (previousMetalPlasticColor.current === current) return;

    previousMetalPlasticColor.current = current;

    setValue("modules.metalBase.metalPlastic.edgeSize", null, {
      shouldDirty: true,
      shouldValidate: false,
    });

    clearErrors("modules.metalBase.metalPlastic.edgeSize");
  }, [metalPlasticEdgeColor, setValue, clearErrors]);

  // غیرفعال‌سازی آهن/استیل پلاستیک
  useEffect(() => {
    if (isMetalPlasticEnabled) return;

    const fields = [
      "modules.metalBase.metalPlastic.brandName",
      "modules.metalBase.metalPlastic.edgeColor",
      "modules.metalBase.metalPlastic.edgeSize",
    ] as const;

    for (const field of fields) {
      if (getValues(field) != null) {
        setValue(field, null, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    }

    clearErrors([...fields]);

    if (
      !canUseMetalPlastic &&
      getValues("modules.metalBase.metalPlastic.enabled")
    ) {
      setValue("modules.metalBase.metalPlastic.enabled", false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [
    isMetalPlasticEnabled,
    canUseMetalPlastic,
    getValues,
    setValue,
    clearErrors,
  ]);

  // پیش‌فرض دوغی و آهن‌پلاست از isDefault
  useEffect(() => {
    if (!isDoughyEnabled || !doughyBrandNames.length) return;
    const next = nextPricingDefault(
      getValues("modules.metalBase.doughy.brandName"),
      doughyBrandNames,
    );
    if (!next) return;
    setValue("modules.metalBase.doughy.brandName", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [isDoughyEnabled, doughyBrandNames, getValues, setValue]);

  useEffect(() => {
    if (!isDoughyEnabled || !doughyBrandName || !doughyThicknesses.length) {
      return;
    }
    const next = nextPricingDefault(
      getValues("modules.metalBase.doughy.thickness"),
      doughyThicknesses,
    );
    if (!next) return;
    setValue("modules.metalBase.doughy.thickness", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isDoughyEnabled,
    doughyBrandName,
    doughyThicknesses,
    getValues,
    setValue,
  ]);

  useEffect(() => {
    if (!isMetalPlasticEnabled || !metalPlasticBrandNames.length) return;
    const next = nextPricingDefault(
      getValues("modules.metalBase.metalPlastic.brandName"),
      metalPlasticBrandNames,
    );
    if (!next) return;
    setValue("modules.metalBase.metalPlastic.brandName", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [isMetalPlasticEnabled, metalPlasticBrandNames, getValues, setValue]);

  useEffect(() => {
    if (
      !isMetalPlasticEnabled ||
      !metalPlasticBrandName ||
      !metalPlasticColors.length
    ) {
      return;
    }
    const next = nextPricingDefault(
      getValues("modules.metalBase.metalPlastic.edgeColor"),
      metalPlasticColors,
    );
    if (!next) return;
    setValue("modules.metalBase.metalPlastic.edgeColor", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isMetalPlasticEnabled,
    metalPlasticBrandName,
    metalPlasticColors,
    getValues,
    setValue,
  ]);

  useEffect(() => {
    if (
      !isMetalPlasticEnabled ||
      !metalPlasticBrandName ||
      !metalPlasticEdgeColor ||
      !metalPlasticSizes.length
    ) {
      return;
    }
    const next = nextPricingDefault(
      getValues("modules.metalBase.metalPlastic.edgeSize"),
      metalPlasticSizes,
    );
    if (!next) return;
    setValue("modules.metalBase.metalPlastic.edgeSize", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isMetalPlasticEnabled,
    metalPlasticBrandName,
    metalPlasticEdgeColor,
    metalPlasticSizes,
    getValues,
    setValue,
  ]);

  // -----------------------------------------
  // Render
  // -----------------------------------------

  if (!canUseMetalBase) return null;

  return (
    <div className="gap-16x flex flex-col">
      {/* پایه فلزی */}
      <RField
        name="modules.metalBase.enabled"
        label={category.includes("Iron") ? "پایه آهن؟" : "پایه استیل؟"}
        Component={Checkbox}
      />

      {isMetalBaseEnabled && (
        <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
          <RField
            name="modules.metalBase.baseType"
            label="نوع پایه فلزی"
            Component={ComboboxById}
            items={baseItems}
            isDisabled={baseItems.length === 0}
            validate={validators.required}
            portal
            size="sm"
          />

          <RField
            name="modules.metalBase.baseHeight"
            label="ارتفاع پایه"
            Component={ComboboxById}
            items={baseHeightItems}
            isDisabled={baseHeightItems.length === 0}
            validate={validators.required}
            portal
            size="sm"
          />
        </div>
      )}

      {/* رینگی دو لبه */}
      {canUseDoubleEdgeRing && (
        <div className="gap-16x flex flex-col">
          <RField
            name="modules.metalBase.doubleEdgeRing.enabled"
            label="رینگی دو لبه باشد؟"
            Component={Checkbox}
          />

          {isDoubleEdgeRingEnabled && (
            <RField
              name="modules.metalBase.doubleEdgeRing.edgeSize"
              label="اندازه لبه دوم رینگی"
              Component={ComboboxById}
              items={secondEdgeSizeItems}
              validate={validators.required}
              portal
              size="sm"
            />
          )}
        </div>
      )}
      {/* آهن/استیل پلاست */}

      {canUseMetalPlastic && (
        <div className="gap-16x flex flex-col">
          <RField
            name="modules.metalBase.metalPlastic.enabled"
            label={category.includes("Iron") ? "آهن پلاست؟" : "استیل پلاست؟"}
            Component={Checkbox}
          />

          {isMetalPlasticEnabled && (
            <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
              <RField
                name="modules.metalBase.metalPlastic.brandName"
                label="برند پلاستیک"
                Component={ComboboxById}
                items={metalPlasticBrandItems}
                validate={validators.required}
                portal
                size="sm"
              />

              <RField
                name="modules.metalBase.metalPlastic.edgeColor"
                label="رنگ لبه پلاستیک"
                Component={ComboboxById}
                items={metalPlasticColorItems}
                isDisabled={!metalPlasticBrandName}
                validate={validators.required}
                portal
                size="sm"
              />

              <RField
                name="modules.metalBase.metalPlastic.edgeSize"
                label="اندازه لبه پلاستیک"
                Component={ComboboxById}
                items={metalPlasticSizeItems}
                isDisabled={!metalPlasticBrandName || !metalPlasticEdgeColor}
                validate={validators.required}
                portal
                size="sm"
              />
            </div>
          )}
        </div>
      )}

      {/* دوغی */}
      <RField
        name="modules.metalBase.doughy.enabled"
        label="به دوغی نیاز دارم"
        Component={Checkbox}
      />

      {isDoughyEnabled && (
        <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
          <RField
            name="modules.metalBase.doughy.brandName"
            label="برند دوغی"
            Component={ComboboxById}
            items={doughyBrandItems}
            isDisabled={doughyBrandItems.length === 0}
            validate={validators.required}
            portal
            size="sm"
          />

          <RField
            name="modules.metalBase.doughy.thickness"
            label="ضخامت دوغی"
            Component={ComboboxById}
            items={doughyThicknessItems}
            isDisabled={!doughyBrandName || doughyThicknessItems.length === 0}
            validate={validators.required}
            portal
            size="sm"
          />

          <RField
            name="modules.metalBase.doughy.margin"
            label="حاشیه دوغی"
            Component={ComboboxById}
            items={doughyMarginItems}
            validate={validators.required}
            isDisabled={
              !doughyBrandName ||
              !doughyThickness ||
              doughyMarginItems.length === 0
            }
            portal
            size="sm"
          />
        </div>
      )}
    </div>
  );
};

export default MetalBaseModule;
