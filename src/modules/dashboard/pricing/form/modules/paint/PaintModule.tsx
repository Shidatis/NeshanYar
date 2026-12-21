"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { validators } from "st/constants/validators";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import {
  nextPricingDefaultOrFirst,
  toPricingComboItems,
} from "@/modules/dashboard/pricing/form/pricingOptionItems";

import { getPaintDefaults } from "./Paint.default";
import { canUsePaint } from "./Paint.payload";
import { usePaintOptions } from "./usePaintOptions";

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

  const category = boardType?.id ?? "";

  const isPaintAvailable = canUsePaint(category, cutMaterialName);
  const isPaintEnabled = isPaintAvailable && enabled === true;

  const { data } = usePaintOptions(
    category,
    category !== "Cut" || isPaintEnabled,
  );

  const options = data?.data;
  const colors = options?.colors ?? [];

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

  useEffect(() => {
    if (!isPaintEnabled || !colors.length) return;

    const next = nextPricingDefaultOrFirst(
      getValues("modules.paint.color"),
      colors,
      options?.defaultColor,
    );
    if (!next) return;

    setValue("modules.paint.color", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [isPaintEnabled, colors, options?.defaultColor, getValues, setValue]);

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
          items={toPricingComboItems(colors)}
          validate={validators.required}
          portal
          size="sm"
        />
      )}
    </div>
  );
};

export default PaintModule;
