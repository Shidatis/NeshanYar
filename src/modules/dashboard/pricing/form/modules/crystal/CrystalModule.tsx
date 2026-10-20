
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import type { PricingFormValues } from "../../PricingForm.types";

import { getCrystalDefaults } from "./Crystal.defaults";
import { useCrystalOptions } from "./useCrystalOptions";

const DISABLED_CATEGORIES = [
  "SimpleIron",
  "SimpleSteel",
  "Cut",
];

const toItems = (values: string[]) =>
  values.filter(Boolean).map((value) => ({
    id: value,
    label: value,
  }));

const CrystalModule = () => {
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
    name: "modules.crystal.enabled",
  });

  const model = useWatch({
    control,
    name: "modules.crystal.model",
  });

  const category = boardType?.id ?? "";

  const canUseCrystal =
    !!category &&
    !DISABLED_CATEGORIES.includes(category);

  const isCrystalEnabled =
    canUseCrystal && enabled === true;

  // گزینه‌های اولیه و رنگ‌های وابسته به مدل
  const optionsQuery = useCrystalOptions(
    { model },
    isCrystalEnabled
  );

  const options = optionsQuery.data?.data;

  const models = options?.models ?? [];

  const colors = useMemo(
    () => (model ? options?.colors ?? [] : []),
    [model, options?.colors],
  );

  // تشخیص تغییر مدل
  const previousModel = useRef<string | null | undefined>(
    undefined
  );

  // غیرفعال‌شدن کریستال یا تغییر به دسته غیرمجاز
  useEffect(() => {
    if (isCrystalEnabled) return;

    const current = getValues("modules.crystal");

    if (
      current?.enabled ||
      current?.model != null ||
      current?.color != null
    ) {
      setValue("modules.crystal", getCrystalDefaults(), {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors("modules.crystal");
  }, [
    isCrystalEnabled,
    getValues,
    setValue,
    clearErrors,
  ]);

  // تغییر مدل باعث پاک‌شدن رنگ می‌شود
  useEffect(() => {
    const currentModel = model ?? null;

    if (previousModel.current === undefined) {
      previousModel.current = currentModel;
      return;
    }

    if (previousModel.current === currentModel) return;

    previousModel.current = currentModel;

    if (getValues("modules.crystal.color") != null) {
      setValue("modules.crystal.color", null, {
        shouldDirty: true,
        shouldValidate: false,
      });
    }

    clearErrors("modules.crystal.color");
  }, [
    model,
    getValues,
    setValue,
    clearErrors,
  ]);

  // اعمال مدل پیش‌فرض API هنگام فعال‌سازی
  useEffect(() => {
    if (!isCrystalEnabled || !options) return;

    if (
      !getValues("modules.crystal.model") &&
      options.defaultModel
    ) {
      setValue(
        "modules.crystal.model",
        options.defaultModel,
        {
          shouldDirty: false,
          shouldValidate: false,
        }
      );
    }
  }, [
    isCrystalEnabled,
    options,
    getValues,
    setValue,
  ]);

  // رنگ پیش‌فرض فقط در صورت معتبر بودن
  useEffect(() => {
    if (
      !isCrystalEnabled ||
      !model ||
      !options?.defaultColor
    ) {
      return;
    }

    const currentColor =
      getValues("modules.crystal.color");

    if (
      !currentColor &&
      colors.includes(options.defaultColor)
    ) {
      setValue(
        "modules.crystal.color",
        options.defaultColor,
        {
          shouldDirty: false,
          shouldValidate: false,
        }
      );
    }
  }, [
    isCrystalEnabled,
    model,
    options,
    colors,
    getValues,
    setValue,
  ]);

  if (!canUseCrystal) return null;

  return (
    <div className="flex flex-col gap-16x">
      <RField
        name="modules.crystal.enabled"
        label="به کریستال نیاز دارم"
        Component={Checkbox}
      />

      {isCrystalEnabled && (
        <div className="grid grid-cols-1 gap-16x md:grid-cols-2">
          <RField
            name="modules.crystal.model"
            label="مدل کریستال"
            Component={ComboboxById}
            items={toItems(models)}
            portal
            size="sm"
          />

          <RField
            name="modules.crystal.color"
            label="رنگ کریستال"
            Component={ComboboxById}
            items={toItems(colors)}
            isDisabled={!model}
            portal
            size="sm"
          />
        </div>
      )}
    </div>
  );
};

export default CrystalModule;
