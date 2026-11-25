"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { validators } from "st/constants/validators";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getPaintDefaults } from "./Paint.default";
import { canUsePaint } from "./Paint.payload";
import { usePaintOptions } from "./usePaintOptions";

const toItems = (values: string[]) =>
  values.filter(Boolean).map((value) => ({
    id: value,
    label: value,
  }));

const PaintModule = () => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });
  const cutMaterialName = useWatch({
    control,
    name: "modules.material.layer1.material.materialName",
  });

  const enabled = useWatch({
    control,
    name: "modules.paint.enabled",
  });

  const color = useWatch({
    control,
    name: "modules.paint.color",
  });

  const category = boardType?.id ?? "";

  const isPaintAvailable = canUsePaint(category, cutMaterialName);
  const isPaintEnabled = isPaintAvailable && enabled === true;

  // دریافت گزینه‌های رنگ
  const { data } = usePaintOptions(
    category,
    category !== "Cut" || isPaintEnabled,
  );

  const options = data?.data;
  const colors = options?.colors ?? [];

  // پاک‌سازی هنگام غیرفعال‌شدن یا دسته غیرمجاز
  useEffect(() => {
    if (isPaintEnabled) return;

    const current = getValues("modules.paint");

    if (current?.enabled || current?.color != null) {
      setValue("modules.paint", getPaintDefaults(), {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors("modules.paint");
  }, [isPaintEnabled, getValues, setValue, clearErrors]);

  // اعمال رنگ پیش‌فرض فقط هنگام فعال‌سازی
  useEffect(() => {
    if (!isPaintEnabled || !options) return;

    if (
      !color &&
      options.defaultColor &&
      options.colors.includes(options.defaultColor)
    ) {
      setValue("modules.paint.color", options.defaultColor, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [isPaintEnabled, options, color, setValue]);

  if (!isPaintAvailable) return null;

  return (
    <div className="gap-16x flex flex-col">
      <RField
        name="modules.paint.enabled"
        label="رنگ شود؟"
        Component={Checkbox}
      />

      {isPaintEnabled && (
        <RField
          name="modules.paint.color"
          label="رنگ"
          Component={ComboboxById}
          items={toItems(colors)}
          validate={validators.required}
          portal
          size="sm"
        />
      )}
    </div>
  );
};

export default PaintModule;
