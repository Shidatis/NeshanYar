"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import { nextPricingDefaultOrFirst } from "@/modules/dashboard/pricing/form/pricingOptionItems";
import { usePowerOption } from "./usePowerOption";

const PowerModule = () => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  const enabled = useWatch({
    control,
    name: "modules.power.enabled",
  });

  const { data, isLoading } = usePowerOption();

  const options = data?.data ?? null;

  const qualityFactors = options?.qualityFactors ?? [];

  // پاک‌سازی مقادیر هنگام غیرفعال‌شدن
  useEffect(() => {
    if (enabled) return;

    const current = getValues("modules.power");

    if (current.qualityFactor !== null) {
      setValue("modules.power.qualityFactor", null, {
        shouldDirty: true,
        shouldValidate: false,
      });
    }

    clearErrors("modules.power");
  }, [enabled, getValues, setValue, clearErrors]);

  // مقداردهی کیفیت پیش‌فرض
  useEffect(() => {
    if (!enabled || !options) return;

    const next = nextPricingDefaultOrFirst(
      getValues("modules.power.qualityFactor"),
      qualityFactors,
      options.defaultQualityFactor,
    );
    if (!next) return;

    setValue("modules.power.qualityFactor", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [enabled, options, qualityFactors, getValues, setValue]);

  return (
    <div className="gap-16x flex flex-col">
      <RField
        name="modules.power.enabled"
        label="به پاور نیاز دارم"
        Component={Checkbox}
      />

      {enabled && (
        <RField
          name="modules.power.qualityFactor"
          label="کیفیت پاور"
          Component={ComboboxById}
          items={qualityFactors.map((value) => ({
            id: value,
            label: value,
          }))}
          portal
          size="sm"
          isDisabled={isLoading || qualityFactors.length === 0}
        />
      )}
      {enabled && (
        <p className="body-base">تعداد پاور متناسب با تعداد SMD‌ها خواهد بود</p>
      )}
    </div>
  );
};

export default PowerModule;
