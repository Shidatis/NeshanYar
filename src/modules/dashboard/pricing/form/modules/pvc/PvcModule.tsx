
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
import { BACK_LIGHT_MARGIN_ITEMS } from "@/constants/constants";
import Combobox from "st/components/Form/Combobox/Combobox";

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

  // -----------------------------------------
  // مقادیر فرم
  // -----------------------------------------

  const wantsPvc = useWatch({
    control,
    name: "modules.pvc.needPVC",
  });

  const brandName = useWatch({
    control,
    name: "modules.pvc.brandName",
  });

  // -----------------------------------------
  // قوانین نمایش PVC
  // -----------------------------------------

  const canUsePvc = !!category;

  const isPvcEnabled =
    canUsePvc && wantsPvc === true;

  // -----------------------------------------
  // دریافت برندهای PVC
  // -----------------------------------------

  const brandsQuery = useMaterialOptions(
    {
      category,
      layer: "pvc",
      layerMode,
    },
    isPvcEnabled
  );

  const brandNames =
    brandsQuery.data?.data?.brandNames ?? [];

  // -----------------------------------------
  // دریافت ضخامت بر اساس برند
  // -----------------------------------------

  const thicknessQuery = useMaterialOptions(
    {
      category,
      layer: "pvc",
      layerMode,
      brandName: brandName ?? undefined,
    },
    isPvcEnabled && !!brandName
  );

  const materialThicknesses =
    isPvcEnabled && brandName
      ? thicknessQuery.data?.data?.materialThicknesses ?? []
      : [];
  const pvcHasBackLight = useWatch({
    name: "modules.pvc.pvcHasBackLight",
  });
  // -----------------------------------------
  // پاک‌سازی PVC هنگام غیرفعال‌شدن
  // -----------------------------------------

  useEffect(() => {
    if (isPvcEnabled) return;

    if (getValues("modules.pvc.brandName") != null) {
      setValue("modules.pvc.brandName", null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    if (getValues("modules.pvc.thickness") != null) {
      setValue("modules.pvc.thickness", null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    if (!canUsePvc && getValues("modules.pvc.needPVC")) {
      setValue("modules.pvc.needPVC", false, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors([
      "modules.pvc.brandName",
      "modules.pvc.thickness",
    ]);
  }, [
    isPvcEnabled,
    canUsePvc,
    getValues,
    setValue,
    clearErrors,
  ]);

  // -----------------------------------------
  // پاک‌سازی ضخامت هنگام تغییر برند
  // -----------------------------------------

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
  }, [
    brandName,
    getValues,
    setValue,
    clearErrors,
  ]);

  // -----------------------------------------
  // Render
  // -----------------------------------------

  if (!canUsePvc) return null;

  return (
    <div className="flex flex-col gap-16x">

      {/* فعال‌سازی PVC */}
      <RField
        name="modules.pvc.needPVC"
        label="به PVC نیاز دارم"
        Component={Checkbox}
      />

      {/* تنظیمات PVC */}
      {isPvcEnabled && (
        <div className="grid grid-cols-1 gap-16x md:grid-cols-2">

          {/* برند PVC */}
          <RField
            name="modules.pvc.brandName"
            label="برند PVC"
            Component={ComboboxById}
            items={toItems(brandNames)}
            validate={validators.required}
            portal
            size="sm"
          />

          {/* ضخامت PVC */}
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
      <RField
        name="modules.pvc.pvcHasBackLight"
        label="PVC بکلایت دارد"
        Component={Checkbox}
      />
      {pvcHasBackLight && (
          <RField
            name="modules.pvc.backLightMargin"
            label="حاشیه بکلایت"
            Component={Combobox}
            items={BACK_LIGHT_MARGIN_ITEMS}
            placeholder="انتخاب حاشیه"
          />
      )}
    </div>
  );
};

export default PvcModule;
