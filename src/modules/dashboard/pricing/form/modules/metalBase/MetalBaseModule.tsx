
"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { validators } from "st/constants/validators";

import type { PricingFormValues } from "../../PricingForm.types";

import { useMetalBaseOptions } from "./useMetalBaseOptions";

const MetalBaseModule = () => {
  const {
    control,
    getValues,
    setValue,
    clearErrors,
  } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const enabled = useWatch({
    control,
    name: "modules.metalBase.enabled",
  });

  const category = boardType?.id ?? "";

  const canUseMetalBase = !!category;

  const isMetalBaseEnabled =
    canUseMetalBase && enabled === true;

  // دریافت گزینه‌های پایه فلزات
  const { data } = useMetalBaseOptions(
    category
  );

  const options = data?.data;

  const baseItems = (options?.bases ?? []).map(
    (item) => ({
      id: item.baseType,
      label: item.baseType,
    })
  );

  // پاک‌سازی هنگام غیرفعال‌شدن
  useEffect(() => {
    if (isMetalBaseEnabled) return;

    if (getValues("modules.metalBase.baseType") != null) {
      setValue("modules.metalBase.baseType", null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    if (!canUseMetalBase && getValues("modules.metalBase.enabled")) {
      setValue("modules.metalBase.enabled", false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors("modules.metalBase");
  }, [
    isMetalBaseEnabled,
    canUseMetalBase,
    getValues,
    setValue,
    clearErrors,
  ]);

  // اعمال نوع پایه پیش‌فرض از API
  useEffect(() => {
    if (!isMetalBaseEnabled || !options) return;

    const currentBaseType = getValues(
      "modules.metalBase.baseType"
    );

    if (currentBaseType != null) return;

    const defaultBaseType =
      options.defaultBaseType ??
      options.bases.find((item) => item.isDefault)?.baseType ??
      null;

    if (
      defaultBaseType &&
      options.bases.some(
        (item) => item.baseType === defaultBaseType
      )
    ) {
      setValue(
        "modules.metalBase.baseType",
        defaultBaseType,
        {
          shouldDirty: false,
          shouldValidate: false,
        }
      );
    }
  }, [
    isMetalBaseEnabled,
    options,
    getValues,
    setValue,
  ]);

  if (!canUseMetalBase) return null;
  console.log(category.includes("Iron"));
  return (
    <div className="flex flex-col gap-16x">
      <RField
        name="modules.metalBase.enabled"
        label={category.includes("Iron") ? "پایه آهن؟" : "پایه استیل ؟"}
        Component={Checkbox}
      />

      {isMetalBaseEnabled && (
        <RField
          name="modules.metalBase.baseType"
          label="نوع پایه فلزی"
          Component={ComboboxById}
          items={baseItems}
          validate={validators.required}
          portal
          size="sm"
        />
      )}
    </div>
  );
};

export default MetalBaseModule;
