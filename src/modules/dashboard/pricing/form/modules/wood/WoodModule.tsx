
"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";

import { validators } from "st/constants/validators";

import type { PricingFormValues } from "../../PricingForm.types";
import { useWoodOptions } from "./useWoodOptions";

const WoodModule = () => {
  const {
    control,
    getValues,
    setValue,
    clearErrors,
  } = useFormContext<PricingFormValues>();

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

  // const brandItems = (options?.brandNames ?? []).map(
  //   (brandName) => ({
  //     id: brandName,
  //     label: brandName,
  //   })
  // );

  const thicknessItems = (
    options?.materialThicknesses ?? []
  ).map((thickness) => ({
    id: String(thickness),
    label: String(thickness),
  }));

  // پاک‌سازی اطلاعات هنگام غیرفعال‌شدن چوب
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
  }, [
    enabled,
    getValues,
    setValue,
    clearErrors,
  ]);

  return (
    <div className="flex flex-col gap-16x">
        {/* <div className="grid grid-cols-1 gap-16x md:grid-cols-2">
          <RField
            name="modules.wood.brandName"
            label="برند چوب"
            Component={ComboboxById}
            items={brandItems}
            validate={validators.required}
            portal
            size="sm"
          /> */}

          <RField
            name="modules.wood.thickness"
            label="ضخامت چوب"
            Component={ComboboxById}
            items={thicknessItems}
            validate={validators.required}
            portal
            size="sm"
          />
        {/* </div> */}
    </div>
  );
};

export default WoodModule;
