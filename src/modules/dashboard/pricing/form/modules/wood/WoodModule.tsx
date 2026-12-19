"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { validators } from "st/constants/validators";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import {
  nextPricingDefaultOrFirst,
  toPricingComboItems,
} from "@/modules/dashboard/pricing/form/pricingOptionItems";
import { useWoodOptions } from "./useWoodOptions";

const WoodModule = () => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  const enabled = useWatch({
    control,
    name: "modules.wood.enabled",
  });

  const category = useWatch({
    control,
    name: "boardType.id",
  });

  const { data } = useWoodOptions(category ?? "");

  const options = data?.data;
  const brandNames = options?.brandNames ?? [];
  const materialThicknesses = options?.materialThicknesses ?? [];

  useEffect(() => {
    if (enabled) return;

    const fields = [
      "modules.wood.brandName",
      "modules.wood.thickness",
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
  }, [enabled, getValues, setValue, clearErrors]);

  useEffect(() => {
    if (!enabled || !materialThicknesses.length) return;

    const next = nextPricingDefaultOrFirst(
      getValues("modules.wood.thickness"),
      materialThicknesses,
    );
    if (!next) return;

    setValue("modules.wood.thickness", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [enabled, materialThicknesses, getValues, setValue]);

  useEffect(() => {
    if (!enabled || !brandNames.length) return;

    const next = nextPricingDefaultOrFirst(
      getValues("modules.wood.brandName"),
      brandNames,
    );
    if (!next) return;

    setValue("modules.wood.brandName", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [enabled, brandNames, getValues, setValue]);

  return (
    <div className="gap-16x flex flex-col">
      <RField
        name="modules.wood.thickness"
        label="ضخامت چوب"
        Component={ComboboxById}
        items={toPricingComboItems(materialThicknesses)}
        validate={validators.required}
        portal
        size="sm"
      />
    </div>
  );
};

export default WoodModule;
