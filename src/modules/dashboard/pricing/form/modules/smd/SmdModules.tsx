
"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "../../PricingForm.types";

import { getSmdDefaults } from "./Smd.defaults";
import { useSmdOptions } from "./useSmdOptions";
import SmdLightFields from "./SmdLightFields";

type Props = {
  smdAllowsFront: boolean;
};

const SmdModule = ({ smdAllowsFront }: Props) => {
  const {
    control,
    getValues,
    setValue,
    clearErrors,
  } = useFormContext<PricingFormValues>();

  const needPVC = useWatch({
    control,
    name: "modules.pvc.needPVC",
  });

  const frontEnabled = useWatch({
    control,
    name: "modules.smd.front.enabled",
  });

  const backEnabled = useWatch({
    control,
    name: "modules.smd.back.enabled",
  });

  const isPvcEnabled = needPVC === true;

  // دریافت گزینه‌های عمومی SMD برای برند و کیفیت
  const { data } = useSmdOptions({}, isPvcEnabled);

  const options = data?.data ?? null;

  // پاک‌سازی تمام مقادیر SMD هنگام خاموش شدن PVC
  useEffect(() => {
    if (isPvcEnabled) return;

    const current = getValues("modules.smd");

    if (
      current?.front.enabled ||
      current?.back.enabled ||
      current?.front.brandName ||
      current?.back.brandName
    ) {
      setValue("modules.smd", getSmdDefaults(), {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors("modules.smd");
  }, [
    isPvcEnabled,
    getValues,
    setValue,
    clearErrors,
  ]);

  // اگر نور جلو برای دسته فعلی مجاز نباشد، اطلاعات آن پاک شود
  useEffect(() => {
    if (smdAllowsFront) return;

    const front = getValues("modules.smd.front");

    if (
      front.enabled ||
      front.brandName ||
      front.qualityName ||
      front.firstColor ||
      front.secondColor
    ) {
      setValue(
        "modules.smd.front",
        getSmdDefaults().front,
        {
          shouldDirty: false,
          shouldValidate: false,
        }
      );
    }

    clearErrors("modules.smd.front");
  }, [
    smdAllowsFront,
    getValues,
    setValue,
    clearErrors,
  ]);

  // مقداردهی پیش‌فرض برند و کیفیت برای هر سمت
  useEffect(() => {
    if (!isPvcEnabled || !options) return;

    const sides = ["front", "back"] as const;

    for (const side of sides) {
      const enabled = getValues(
        `modules.smd.${side}.enabled`
      );

      if (
        !enabled ||
        (side === "front" && !smdAllowsFront)
      ) {
        continue;
      }

      const brandPath =
        `modules.smd.${side}.brandName` as const;

      const qualityPath =
        `modules.smd.${side}.qualityName` as const;

      if (
        !getValues(brandPath) &&
        options.defaultBrandName
      ) {
        setValue(
          brandPath,
          options.defaultBrandName,
          {
            shouldDirty: false,
            shouldValidate: false,
          }
        );
      }

      if (
        !getValues(qualityPath) &&
        options.defaultQualityName
      ) {
        setValue(
          qualityPath,
          options.defaultQualityName,
          {
            shouldDirty: false,
            shouldValidate: false,
          }
        );
      }
    }
  }, [
    isPvcEnabled,
    options,
    frontEnabled,
    backEnabled,
    smdAllowsFront,
    getValues,
    setValue,
  ]);

  if (!isPvcEnabled) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-16x">
      {smdAllowsFront && (
        <SmdLightFields
          side="front"
          options={options}
        />
      )}

      <SmdLightFields
        side="back"
        options={options}
      />
    </div>
  );
};

export default SmdModule;
