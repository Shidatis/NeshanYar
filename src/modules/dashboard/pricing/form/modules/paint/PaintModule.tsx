
"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { validators } from "st/constants/validators";

import type { PricingFormValues } from "../../PricingForm.types";

import { getPaintDefaults } from "./Paint.default";
import { usePaintOptions } from "./usePaintOptions";

const IRON_CATEGORIES = [
  "SimpleIron",
  "RingIron",
  "VacuumIronRing",
];

const toItems = (values: string[]) =>
  values.filter(Boolean).map((value) => ({
    id: value,
    label: value,
  }));

const PaintModule = () => {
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
    name: "modules.paint.enabled",
  });

  const color = useWatch({
    control,
    name: "modules.paint.color",
  });

  const category = boardType?.id ?? "";

  const canUsePaint =
    !!category && IRON_CATEGORIES.includes(category);

  const isPaintEnabled =
    canUsePaint && enabled === true;

  // دریافت گزینه‌های رنگ
  const { data } = usePaintOptions(category);

  const options = data?.data;
  const colors = options?.colors ?? [];

  // تشخیص فعال‌سازی جدید
  const previousEnabled = useRef<boolean | undefined>(
    undefined
  );

  // پاک‌سازی هنگام غیرفعال‌شدن یا دسته غیرمجاز
  useEffect(() => {
    if (isPaintEnabled) return;

    const current = getValues("modules.paint");

    if (
      current?.enabled ||
      current?.color != null
    ) {
      setValue("modules.paint", getPaintDefaults(), {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors("modules.paint");
  }, [
    isPaintEnabled,
    getValues,
    setValue,
    clearErrors,
  ]);

  // اعمال رنگ پیش‌فرض فقط هنگام فعال‌سازی
  useEffect(() => {

    previousEnabled.current = isPaintEnabled;

    if (!isPaintEnabled || !options) return;

    if (
      !color &&
      options.defaultColor &&
      colors.includes(options.defaultColor)
    ) {
      setValue(
        "modules.paint.color",
        options.defaultColor,
        {
          shouldDirty: false,
          shouldValidate: false,
        }
      );
    }
  }, [
    isPaintEnabled,
    options,
    colors,
    color,
    setValue,
  ]);

  if (!canUsePaint) return null;

  return (
    <div className="flex flex-col gap-16x">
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
