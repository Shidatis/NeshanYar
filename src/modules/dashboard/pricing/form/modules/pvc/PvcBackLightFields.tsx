"use client";

import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import Checkbox from "st/components/Form/Checkbox";
import { validators } from "st/constants/validators";

import type {
  LayerMode,
  PricingFormValues,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import {
  nextMaterialDefault,
  toMaterialComboItems,
} from "@/modules/dashboard/pricing/form/modules/material/materialOptionItems";
import { useMaterialOptions } from "@/modules/dashboard/pricing/form/modules/material/useMaterialOptions";

type Props = {
  category: string;
  layerMode: LayerMode | null;
};

const toItems = (values: (string | number)[]) =>
  values.map((value) => ({
    id: String(value),
    label: String(value),
  }));

/** فیلدهای PVC بکلایت — زیر نور جلو / بک‌لایت SMD */
const PvcBackLightFields = ({ category, layerMode }: Props) => {
  const { control, getValues, setValue, clearErrors } =
    useFormContext<PricingFormValues>();

  const backlightEnabled = useWatch({
    control,
    name: "modules.pvc.backlight.enabled",
  });

  const backlightBrandName = useWatch({
    control,
    name: "modules.pvc.backlight.brandName",
  });

  const canUsePvc = !!category;
  const isBacklightEnabled = canUsePvc && backlightEnabled === true;

  const backlightBrandsQuery = useMaterialOptions(
    {
      category,
      layer: "pvc",
      layerMode,
    },
    isBacklightEnabled,
  );

  const backlightThicknessQuery = useMaterialOptions(
    {
      category,
      layer: "pvc",
      layerMode,
      brandName: backlightBrandName ?? undefined,
    },
    isBacklightEnabled && !!backlightBrandName,
  );

  const backlightBrandNames = backlightBrandsQuery.data?.data?.brandNames ?? [];

  const backlightThicknesses =
    isBacklightEnabled && backlightBrandName
      ? (backlightThicknessQuery.data?.data?.materialThicknesses ?? [])
      : [];

  useEffect(() => {
    if (isBacklightEnabled) return;

    const fields = [
      "modules.pvc.backlight.brandName",
      "modules.pvc.backlight.thickness",
      "modules.pvc.backlight.margin",
    ] as const;

    for (const path of fields) {
      if (getValues(path) != null) {
        setValue(path, null, {
          shouldDirty: false,
          shouldValidate: false,
        });
      }
    }

    clearErrors([...fields]);
  }, [isBacklightEnabled, getValues, setValue, clearErrors]);

  useEffect(() => {
    if (canUsePvc) return;

    if (getValues("modules.pvc.backlight.enabled")) {
      setValue("modules.pvc.backlight.enabled", false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [canUsePvc, getValues, setValue]);

  const previousBacklightBrand = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const currentBrand = backlightBrandName ?? null;

    if (previousBacklightBrand.current === undefined) {
      previousBacklightBrand.current = currentBrand;
      return;
    }

    if (previousBacklightBrand.current === currentBrand) {
      return;
    }

    previousBacklightBrand.current = currentBrand;

    if (getValues("modules.pvc.backlight.thickness") != null) {
      setValue("modules.pvc.backlight.thickness", null, {
        shouldDirty: true,
        shouldValidate: false,
      });
    }

    clearErrors("modules.pvc.backlight.thickness");
  }, [backlightBrandName, getValues, setValue, clearErrors]);

  useEffect(() => {
    if (!isBacklightEnabled || !backlightBrandNames.length) return;

    const next = nextMaterialDefault(
      getValues("modules.pvc.backlight.brandName"),
      backlightBrandNames,
    );
    if (!next) return;

    setValue("modules.pvc.backlight.brandName", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [isBacklightEnabled, backlightBrandNames, getValues, setValue]);

  useEffect(() => {
    if (
      !isBacklightEnabled ||
      !backlightBrandName ||
      !backlightThicknesses.length
    ) {
      return;
    }

    const next = nextMaterialDefault(
      getValues("modules.pvc.backlight.thickness"),
      backlightThicknesses,
    );
    if (!next) return;

    setValue("modules.pvc.backlight.thickness", next, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    isBacklightEnabled,
    backlightBrandName,
    backlightThicknesses,
    getValues,
    setValue,
  ]);

  useEffect(() => {
    if (!isBacklightEnabled) return;

    const current = getValues("modules.pvc.backlight.margin");
    if (current != null && current !== "") return;

    setValue("modules.pvc.backlight.margin", "0", {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [isBacklightEnabled, getValues, setValue]);

  if (!canUsePvc) return null;

  return (
    <div className="gap-16x flex flex-col">
      <RField
        name="modules.pvc.backlight.enabled"
        label="PVC بکلایت دارد"
        Component={Checkbox}
      />

      {isBacklightEnabled && (
        <div className="gap-16x flex flex-col">
          <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
            <RField
              name="modules.pvc.backlight.brandName"
              label="برند PVC"
              Component={ComboboxById}
              items={toMaterialComboItems(backlightBrandNames)}
              validate={validators.required}
              portal
              size="sm"
            />

            <RField
              name="modules.pvc.backlight.thickness"
              label="ضخامت PVC"
              Component={ComboboxById}
              items={toMaterialComboItems(backlightThicknesses)}
              isDisabled={!backlightBrandName}
              validate={validators.required}
              portal
              size="sm"
            />
          </div>

          <RField
            name="modules.pvc.backlight.margin"
            label="حاشیه بکلایت"
            Component={ComboboxById}
            items={toItems(["0", "1", "1.5", "2"])}
            portal
            size="sm"
          />
        </div>
      )}
    </div>
  );
};

export default PvcBackLightFields;
