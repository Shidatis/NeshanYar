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

import { useMaterialOptions } from "../material/useMaterialOptions";

type Props = {
  category: string;
  layerMode: LayerMode | null;
};

const toItems = (values: (string | number)[]) =>
  values.map((value) => ({
    id: String(value),
    label: String(value),
  }));

const PvcModule = ({ category, layerMode }: Props) => {
  const {
    control,
    getValues,
    setValue,
    clearErrors,
  } = useFormContext<PricingFormValues>();

  const wantsPvc = useWatch({
    control,
    name: "modules.pvc.needPVC",
  });

  const brandName = useWatch({
    control,
    name: "modules.pvc.brandName",
  });

  const canUsePvc = !!category;

  const isPvcEnabled =
    canUsePvc && wantsPvc === true;

  const brandsQuery = useMaterialOptions(
    {
      category,
      layer: "pvc",
      layerMode,
    },
    isPvcEnabled
  );

  const thicknessQuery = useMaterialOptions(
    {
      category,
      layer: "pvc",
      layerMode,
      brandName: brandName ?? undefined,
    },
    isPvcEnabled && !!brandName
  );

  const brandNames =
    brandsQuery.data?.data?.brandNames ?? [];

  const materialThicknesses =
    isPvcEnabled && brandName
      ? thicknessQuery.data?.data?.materialThicknesses ?? []
      : [];

  useEffect(() => {
    if (isPvcEnabled) return;

    const fields = [
      "modules.pvc.brandName",
      "modules.pvc.thickness",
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
  }, [isPvcEnabled, getValues, setValue, clearErrors]);

  useEffect(() => {
    if (canUsePvc) return;

    if (getValues("modules.pvc.needPVC")) {
      setValue("modules.pvc.needPVC", false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }
  }, [canUsePvc, getValues, setValue]);

  const previousBrand = useRef<
    string | null | undefined
  >(undefined);

  useEffect(() => {
    const currentBrand = brandName ?? null;

    if (previousBrand.current === undefined) {
      previousBrand.current = currentBrand;
      return;
    }

    if (previousBrand.current === currentBrand) {
      return;
    }

    previousBrand.current = currentBrand;

    if (getValues("modules.pvc.thickness") != null) {
      setValue("modules.pvc.thickness", null, {
        shouldDirty: true,
        shouldValidate: false,
      });
    }

    clearErrors("modules.pvc.thickness");
  }, [brandName, getValues, setValue, clearErrors]);

  if (!canUsePvc) return null;

  return (
    <div className="flex flex-col gap-16x">
      <RField
        name="modules.pvc.needPVC"
        label="به PVC نیاز دارم"
        Component={Checkbox}
      />

      {isPvcEnabled && (
        <div className="grid grid-cols-1 gap-16x md:grid-cols-2">
          <RField
            name="modules.pvc.brandName"
            label="برند PVC"
            Component={ComboboxById}
            items={toItems(brandNames)}
            validate={validators.required}
            portal
            size="sm"
          />

          <RField
            name="modules.pvc.thickness"
            label="ضخامت PVC"
            Component={ComboboxById}
            items={toItems(materialThicknesses)}
            isDisabled={!brandName}
            validate={validators.required}
            portal
            size="sm"
          />
        </div>
      )}
    </div>
  );
};

export default PvcModule;
