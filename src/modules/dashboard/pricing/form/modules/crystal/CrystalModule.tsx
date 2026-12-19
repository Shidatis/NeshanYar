"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import { nextPricingDefaultOrFirst } from "@/modules/dashboard/pricing/form/pricingOptionItems";

import { getCrystalDefaults } from "./Crystal.defaults";
import { useCrystalOptions } from "./useCrystalOptions";

const DISABLED_CATEGORIES = ["SimpleIron", "SimpleSteel", "Cut"];

const toItems = (values: string[]) =>
  values.filter(Boolean).map((value) => ({
    id: value,
    label: value,
  }));

const CrystalModule = () => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const enabled = useWatch({
    control,
    name: "modules.crystal.enabled",
  });

  const category = boardType?.id ?? "";

  const canUseCrystal = !!category && !DISABLED_CATEGORIES.includes(category);

  const isCrystalEnabled = canUseCrystal && enabled === true;

  // گزینه‌های اولیه
  const optionsQuery = useCrystalOptions({}, isCrystalEnabled);

  const options = optionsQuery.data?.data;
  const colors = options?.colors ?? [];
  const positions = options?.positions ?? [];

  // غیرفعال‌شدن کریستال یا تغییر به دسته غیرمجاز
  useEffect(() => {
    if (isCrystalEnabled) return;

    const current = getValues("modules.crystal");

    if (current?.enabled || current?.color != null) {
      setValue("modules.crystal", getCrystalDefaults(), {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors("modules.crystal");
  }, [isCrystalEnabled, getValues, setValue, clearErrors]);

  // اعمال رنگ پیش‌فرض API هنگام فعال‌سازی
  useEffect(() => {
    if (!isCrystalEnabled || !options) return;

    const next = nextPricingDefaultOrFirst(
      getValues("modules.crystal.color"),
      colors,
      options.defaultColor,
    );
    if (!next) return;

    setValue("modules.crystal.color", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [isCrystalEnabled, options, colors, getValues, setValue]);

  if (!canUseCrystal) return null;

  return (
    <div className="gap-16x flex flex-col">
      <RField
        name="modules.crystal.enabled"
        label="به کریستال نیاز دارم"
        Component={Checkbox}
      />

      {isCrystalEnabled && (
        <RField
          name="modules.crystal.color"
          label="رنگ کریستال"
          Component={ComboboxById}
          items={toItems(colors)}
          isDisabled={colors.length === 0}
          portal
          size="sm"
        />
      )}
      {isCrystalEnabled && (
        <RField
          name="modules.crystal.position"
          label="موقعیت کریستال"
          Component={ComboboxById}
          items={positions.map((position) => ({
            id: position.value,
            label: position.label,
          }))}
          isDisabled={positions.length === 0}
        />
      )}
    </div>
  );
};

export default CrystalModule;
