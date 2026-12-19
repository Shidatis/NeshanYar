"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { useSmdOptions } from "./useSmdOptions";
import { validators } from "st/constants/validators";
import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import { nextPricingDefaultOrFirst } from "@/modules/dashboard/pricing/form/pricingOptionItems";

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

  const brandName2 = useWatch({
    control,
    name: `${fieldName}.brandName2`,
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

  const qualityColors = qualityName ? (filteredOptions?.colors ?? []) : [];
  const firstColors = useMemo(
    () => (brandName && qualityName ? qualityColors : []),
    [brandName, qualityName, qualityColors],
  );
  const secondColors = useMemo(
    () => (brandName2 && qualityName ? qualityColors : []),
    [brandName2, qualityName, qualityColors],
  );

  // تا رسیدن گزینه‌ها، رنگ ذخیره‌شده/انتخاب‌شده کیفیت حفظ شود
  const requiresColor = !optionsReady || filteredOptions.requiresColor === true;
  const showFirstColor = requiresColor && (isSingle || isCombined);
  const showSecondColor = requiresColor && isCombined;

  // مقادیر قبلی برای تشخیص تغییر واقعی
  const previousBrand = useRef<string | null | undefined>(undefined);

  const previousBrand2 = useRef<string | null | undefined>(undefined);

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

  // تغییر برند اول: فقط رنگ اول پاک شود
  useEffect(() => {
    const currentBrand = brandName ?? null;

    if (previousBrand.current === undefined) {
      previousBrand.current = currentBrand;
      return;
    }

    if (previousBrand.current === currentBrand) return;

    previousBrand.current = currentBrand;

    const firstColorPath = `${fieldName}.firstColor` as const;
    const nextFirstColor =
      currentBrand && qualityName
        ? nextPricingDefaultOrFirst(
            null,
            qualityColors,
            filteredOptions?.defaultColor,
          )
        : null;

    setValue(firstColorPath, nextFirstColor, {
      shouldDirty: true,
      shouldValidate: false,
    });

    clearErrors([firstColorPath]);
  }, [
    brandName,
    qualityName,
    qualityColors,
    filteredOptions?.defaultColor,
    fieldName,
    getValues,
    setValue,
    clearErrors,
  ]);

  // تغییر برند رنگ دوم: فقط رنگ دوم پاک شود
  useEffect(() => {
    const currentBrand2 = brandName2 ?? null;

    if (previousBrand2.current === undefined) {
      previousBrand2.current = currentBrand2;
      return;
    }

    if (previousBrand2.current === currentBrand2) return;

    previousBrand2.current = currentBrand2;

    const secondColorPath = `${fieldName}.secondColor` as const;
    const nextSecondColor =
      currentBrand2 && qualityName
        ? nextPricingDefaultOrFirst(
            null,
            qualityColors,
            filteredOptions?.defaultColor,
          )
        : null;

    setValue(secondColorPath, nextSecondColor, {
      shouldDirty: true,
      shouldValidate: false,
    });

    clearErrors([secondColorPath]);
  }, [
    brandName2,
    qualityName,
    qualityColors,
    filteredOptions?.defaultColor,
    fieldName,
    getValues,
    setValue,
    clearErrors,
  ]);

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
    if (!isEnabled || !showFirstColor || !firstColors.length) return;

    const firstColorPath = `${fieldName}.firstColor` as const;
    const next = nextPricingDefaultOrFirst(
      getValues(firstColorPath),
      firstColors,
      filteredOptions?.defaultColor,
    );
    if (!next) return;

    setValue(firstColorPath, next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isEnabled,
    showFirstColor,
    firstColors,
    filteredOptions?.defaultColor,
    fieldName,
    getValues,
    setValue,
  ]);

  // در ترکیبی، همان پیش‌فرض رنگ اول برای رنگ دوم
  useEffect(() => {
    if (!isEnabled || !showSecondColor || !secondColors.length) return;

    const secondColorPath = `${fieldName}.secondColor` as const;
    const next = nextPricingDefaultOrFirst(
      getValues(secondColorPath),
      secondColors,
      filteredOptions?.defaultColor,
    );
    if (!next) return;

    setValue(secondColorPath, next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isEnabled,
    showSecondColor,
    secondColors,
    filteredOptions?.defaultColor,
    fieldName,
    getValues,
    setValue,
  ]);

  // برند پیش‌فرض بعد از انتخاب کیفیت (وقتی فیلد خالی است)
  useEffect(() => {
    if (!isEnabled || !qualityName || !brandNames.length) return;

    const brandPath = `${fieldName}.brandName` as const;
    const next = nextPricingDefaultOrFirst(
      getValues(brandPath),
      brandNames,
      filteredOptions?.defaultBrandName,
    );
    if (!next) return;

    setValue(brandPath, next, {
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

  // در ترکیبی، همان پیش‌فرض برند اول برای برند رنگ دوم
  useEffect(() => {
    if (!isEnabled || !isCombined || !qualityName || !brandNames.length) return;

    const brand2Path = `${fieldName}.brandName2` as const;
    const next = nextPricingDefaultOrFirst(
      getValues(brand2Path),
      brandNames,
      filteredOptions?.defaultBrandName,
    );
    if (!next) return;

    setValue(brand2Path, next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isEnabled,
    isCombined,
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
              items={toItems(firstColors)}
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
              portal
              size="sm"
              validate={validators.required}
            />
          )}
          {showSecondColor && (
            <RField
              name={`${fieldName}.secondColor`}
              label="رنگ دوم"
              Component={ComboboxById}
              items={toItems(secondColors)}
              isDisabled={!brandName2 || !qualityName}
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
