"use client";

import { useEffect } from "react";
import RField from "st/components/Form/RField";
import type {
    EdgeOptionsDto,
    EdgePunchDto,
  } from "./Edge.types";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import { useFormContext,useWatch } from "react-hook-form";
import { validators } from "st/constants/validators";
import { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import Checkbox from "st/components/Form/Checkbox";
import { getMaterialCategoryRule } from "../material/MaterialRules";

type EdgeModuleProps = {
  category: string;
  options: EdgeOptionsDto;
  punches: EdgePunchDto[];
  requiresSecondColor: boolean;
};

const toItems = (values: (string | number)[]) =>
  values.map((value) => ({
    id: String(value),
    label: String(value),
  }));


const EdgeModule = ({
  category,
  options,
  punches,
  requiresSecondColor,
}: EdgeModuleProps) => {
  const {
    control,
    getValues,
    setValue,
    clearErrors,
  } = useFormContext<PricingFormValues>();

  const enablePunch = useWatch({
    control,
    name: "modules.edge.enablePunch",
  });

  const punchId = useWatch({
    control,
    name: "modules.edge.punchId",
  });

  // پاک‌سازی رنگ دوم در صورت عدم نیاز
  useEffect(() => {
    if (requiresSecondColor) return;

    const path = "modules.edge.secondEdgeColor";

    if (getValues(path) !== null) {
      setValue(path, null, {
        shouldValidate: false,
        shouldDirty: false,
      });
    }
  }, [requiresSecondColor, getValues, setValue]);
  const rule = getMaterialCategoryRule(category);
  const canEdgePunch = rule?.canEdgePunch !==false && punches.length >0 ;
  const showEdgeThickness = rule?.showEdgeThickness === true;
  // مدیریت پانچ لبه
  useEffect(() => {
    const enablePath = "modules.edge.enablePunch" as const;
    const punchPath = "modules.edge.punchId" as const;
  
    // پانچ لبه برای این دسته مجاز نیست
    if (!canEdgePunch) {
      if (getValues(enablePath)) {
        setValue(enablePath, false, {
          shouldValidate: false,
          shouldDirty: false,
        });
      }
  
      if (getValues(punchPath) != null) {
        setValue(punchPath, null, {
          shouldValidate: false,
          shouldDirty: false,
        });
      }
  
      clearErrors(punchPath);
      return;
    }
  
    // کاربر پانچ را غیرفعال کرده
    if (!enablePunch) {
      if (getValues(punchPath) != null) {
        setValue(punchPath, null, {
          shouldValidate: false,
          shouldDirty: false,
        });
      }
  
      clearErrors(punchPath);
      return;
    }
  
    // بررسی معتبر بودن پانچ انتخاب‌شده
    const isValid = punches.some(
      (item) => String(item.id) === punchId
    );
  
    if (isValid) return;
  
    // انتخاب پانچ پیش‌فرض
    const defaultPunch = punches.find(
      (item) => item.isDefault
    );
  
    setValue(
      punchPath,
      defaultPunch ? String(defaultPunch.id) : null,
      {
        shouldValidate: false,
        shouldDirty: false,
      }
    );
  }, [
    canEdgePunch,
    enablePunch,
    punchId,
    punches,
    getValues,
    setValue,
    clearErrors,
  ]);

  const punchItems = punches.map((item) => ({
    id: String(item.id),
    label: `${item.edgePunchTitle} - ${item.edgePunchModel}`,
  }));
  
  return (
    <div className="flex flex-col gap-16x">
      <div className="grid grid-cols-1 gap-16x md:grid-cols-2">

        {/* رنگ اول لبه */}
        <RField
          name="modules.edge.edgeColor"
          label={
            requiresSecondColor
            ? "رنگ اول لبه"
            : "رنگ لبه"
          }
          Component={ComboboxById}
          items={toItems(options.edgeColors)}
          validate={validators.required}
          portal
          size="sm"
        />
        {/* برند لبه */}
        <RField
          name="modules.edge.brandName"
          label="برند لبه"
          Component={ComboboxById}
          items={toItems(options.brandNames)}
          validate={validators.required}
          portal
          size="sm"
        />
        {/* رنگ دوم فقط در صورت نیاز */}
        {requiresSecondColor && options.edgeColors2.length > 0 && (
          <RField
          name="modules.edge.secondEdgeColor"
          label="رنگ دوم لبه"
          Component={ComboboxById}
          items={toItems(options.edgeColors2)}
          validate={validators.required}
          isDisabled={options.edgeColors2.length === 0}
          portal
          size="sm"
          />
        )}
        {/* ضخامت لبه */}
        {showEdgeThickness && (
          <RField
          name="modules.edge.edgeThickness"
          label="ضخامت لبه"
          Component={ComboboxById}
          items={toItems(options.edgeThicknesses)}
          validate={validators.required}
          portal
          size="sm"
          />
        )}
        {/* سایز لبه */}
        <RField
          name="modules.edge.edgeSize"
          label="سایز لبه"
          Component={ComboboxById}
          items={toItems(options.edgeSizes)}
          validate={validators.required}
          portal
          size="sm"
        />
      </div>
      {/* فعال‌سازی پانچ لبه */}
      {canEdgePunch && 
        <div className="flex flex-col gap-8x">
          <RField
            name="modules.edge.enablePunch"
            label="آیا نیاز به پانچ لبه دارید؟"
            Component={Checkbox}
          />
          {enablePunch && punches.length > 0 && (
            <RField
            name="modules.edge.punchId"
            label="نوع پانچ لبه"
            Component={ComboboxById}
            items={punchItems}
            validate={validators.required}
            portal
            />
          )}
        </div>
      }
    </div>
  );
};

export default EdgeModule;