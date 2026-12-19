"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { useSmdOptions } from "./useSmdOptions";
import { validators } from "st/constants/validators";
import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

type Props = {
  side: "front" | "back";
  disabled?: boolean;
  category?: string;
};

const toItems = (values: string[]) =>
  values.filter(Boolean).map((value) => ({
    id: value,
    label: value,
  }));

const SmdLightFields = ({ side, category, disabled = false }: Props) => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  const fieldName = `modules.smd.${side}` as const;

  const enabled = useWatch({
    control,
    name: `${fieldName}.enabled`,
  });

  const brandName = useWatch({
    control,
    name: `${fieldName}.brandName`,
  });

  const qualityName = useWatch({
    control,
    name: `${fieldName}.qualityName`,
  });

  const isEnabled = enabled === true && !disabled;

  const isSingle = qualityName === "تکرنگ";
  const isCombined = qualityName === "ترکیبی";

  // گزینه‌های اولیه برای فهرست کیفیت؛ وابسته به انتخاب کیفیت نیست
  const baseOptionsQuery = useSmdOptions({}, isEnabled);
  const baseOptions = baseOptionsQuery.data?.data;

  // دریافت گزینه‌های وابسته به کیفیت
  const costOptionsQuery = useSmdOptions(
    {
      qualityName,
    },
    isEnabled && !!qualityName,
  );
  const filteredOptions = costOptionsQuery.data?.data;
  const optionsReady = filteredOptions != null;

  // برند از API وابسته به کیفیت؛ کیفیت از API اولیه یا وابسته
  const brandNames = qualityName ? (filteredOptions?.brandNames ?? []) : [];

  const qualityNames =
    filteredOptions?.qualityNames ?? baseOptions?.qualityNames ?? [];

  const colors =
    brandName && qualityName ? (filteredOptions?.colors ?? []) : [];

  // تا رسیدن گزینه‌ها، رنگ ذخیره‌شده/انتخاب‌شده کیفیت حفظ شود
  const requiresColor = !optionsReady || filteredOptions.requiresColor === true;
  const showFirstColor = requiresColor && (isSingle || isCombined);
  const showSecondColor = requiresColor && isCombined;

  // مقادیر قبلی برای تشخیص تغییر واقعی
  const previousBrand = useRef<string | null | undefined>(undefined);

  const previousQuality = useRef<string | null | undefined>(undefined);

  // پاک‌سازی اطلاعات هنگام غیرفعال‌شدن
  useEffect(() => {
    if (isEnabled) return;

    const fields = [
      `${fieldName}.brandName`,
      `${fieldName}.brandName2`,
      `${fieldName}.qualityName`,
      `${fieldName}.firstColor`,
      `${fieldName}.secondColor`,
    ] as const;

    for (const path of fields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    }

    if (disabled && getValues(`${fieldName}.enabled`)) {
      setValue(`${fieldName}.enabled`, false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors([...fields]);
  }, [isEnabled, disabled, fieldName, getValues, setValue, clearErrors]);

  // تغییر برند: کیفیت و هر دو رنگ پاک شوند
  useEffect(() => {
    const currentBrand = brandName ?? null;

    if (previousBrand.current === undefined) {
      previousBrand.current = currentBrand;
      return;
    }

    if (previousBrand.current === currentBrand) return;

    previousBrand.current = currentBrand;

    const fields = [
      `${fieldName}.firstColor`,
      `${fieldName}.secondColor`,
    ] as const;

    for (const path of fields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: true,
          shouldValidate: false,
        });
      }
    }

    clearErrors([...fields]);
  }, [brandName, fieldName, getValues, setValue, clearErrors]);

  // تغییر کیفیت: هر دو رنگ پاک شوند
  useEffect(() => {
    const currentQuality = qualityName ?? null;

    if (previousQuality.current === undefined) {
      previousQuality.current = currentQuality;
      return;
    }

    if (previousQuality.current === currentQuality) return;

    previousQuality.current = currentQuality;

    const fields = [
      `${fieldName}.brandName`,
      `${fieldName}.brandName2`,
      `${fieldName}.firstColor`,
      `${fieldName}.secondColor`,
    ] as const;

    for (const path of fields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: true,
          shouldValidate: false,
        });
      }
    }

    clearErrors([...fields]);
  }, [qualityName, fieldName, getValues, setValue, clearErrors]);

  // حذف رنگ‌هایی که نوع نور به آن‌ها نیاز ندارد
  useEffect(() => {
    if (!isEnabled) return;

    const fields = [
      ...(!showFirstColor ? [`${fieldName}.firstColor` as const] : []),
      ...(!showSecondColor ? [`${fieldName}.secondColor` as const] : []),
    ];

    for (const path of fields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: true,
          shouldValidate: false,
        });
      }
    }

    if (fields.length > 0) {
      clearErrors(fields);
    }
  }, [
    isEnabled,
    showFirstColor,
    showSecondColor,
    fieldName,
    getValues,
    setValue,
    clearErrors,
  ]);

  // رنگ پیش‌فرض API وقتی فیلد خالی است
  useEffect(() => {
    if (!isEnabled || !showFirstColor || !colors.length) return;

    const firstColorPath = `${fieldName}.firstColor` as const;
    const current = getValues(firstColorPath);
    if (current != null && current !== "") return;

    const defaultColor = filteredOptions?.defaultColor;
    if (!defaultColor || !colors.includes(defaultColor)) return;

    setValue(firstColorPath, defaultColor, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isEnabled,
    showFirstColor,
    colors,
    filteredOptions?.defaultColor,
    fieldName,
    getValues,
    setValue,
  ]);

  // برند پیش‌فرض بعد از انتخاب کیفیت (وقتی فیلد خالی است)
  useEffect(() => {
    if (!isEnabled || !qualityName || !brandNames.length) return;

    const brandPath = `${fieldName}.brandName` as const;
    const current = getValues(brandPath);
    if (current != null && current !== "") return;

    const defaultBrand = filteredOptions?.defaultBrandName;
    if (!defaultBrand || !brandNames.includes(defaultBrand)) return;

    setValue(brandPath, defaultBrand, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isEnabled,
    qualityName,
    brandNames,
    filteredOptions?.defaultBrandName,
    fieldName,
    getValues,
    setValue,
  ]);

  let backLightLabel = "بک لایت نیاز دارم";
  if (!["Plastic", "SwedishMax", "Swedish", "Chanelium"].includes(category)) {
    backLightLabel = "به نور پشت نیاز دارم";
  }
  return (
    <div className="gap-16x flex flex-col">
      <RField
        name={`${fieldName}.enabled`}
        label={side === "front" ? "به نور جلوی کار نیاز دارم" : backLightLabel}
        Component={Checkbox}
      />

      {isEnabled && (
        <div className="gap-16x grid md:grid-cols-2">
          <RField
            name={`${fieldName}.qualityName`}
            label={side === "front" ? "نور جلوی کار" : "بک لایت"}
            Component={ComboboxById}
            items={toItems(qualityNames)}
            portal
            size="sm"
            className={isCombined ? "col-span-2" : ""}
            validate={validators.required}
          />
          <RField
            name={`${fieldName}.brandName`}
            label={`${isCombined ? "برند SMD رنگ اول" : "برند SMD"}`}
            Component={ComboboxById}
            items={toItems(brandNames)}
            isDisabled={!qualityName}
            portal
            size="sm"
            validate={validators.required}
          />
          {showFirstColor && (
            <RField
              name={`${fieldName}.firstColor`}
              label={
                isCombined
                  ? "رنگ اول"
                  : side === "front"
                    ? "رنگ نور جلوی کار"
                    : "رنگ بک لایت"
              }
              Component={ComboboxById}
              items={toItems(colors)}
              isDisabled={!brandName || !qualityName}
              portal
              size="sm"
              validate={validators.required}
            />
          )}
          {isCombined && (
            <RField
              name={`${fieldName}.brandName2`}
              label="برند SMD رنگ دوم"
              Component={ComboboxById}
              items={toItems(brandNames)}
              isDisabled={!qualityName}
            />
          )}
          {showSecondColor && (
            <RField
              name={`${fieldName}.secondColor`}
              label="رنگ دوم"
              Component={ComboboxById}
              items={toItems(colors)}
              isDisabled={!brandName || !qualityName}
              portal
              size="sm"
              validate={validators.required}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default SmdLightFields;
