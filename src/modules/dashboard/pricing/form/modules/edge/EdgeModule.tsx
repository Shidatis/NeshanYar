
"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import Checkbox from "st/components/Form/Checkbox";
import { validators } from "st/constants/validators";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import type { EdgePunchDto } from "./Edge.types";

import { getMaterialCategoryRule } from "../material/MaterialRules";
import { useEdgeOptions } from "./useEdgeOptions";

type EdgeModuleProps = {
  category: string;
  brandNames: string[];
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
  brandNames,
  punches,
  requiresSecondColor,
}: EdgeModuleProps) => {
  const {
    control,
    getValues,
    setValue,
    clearErrors,
  } = useFormContext<PricingFormValues>();

  // -----------------------------------------
  // قوانین دسته
  // -----------------------------------------

  const rule = getMaterialCategoryRule(category);

  const canEdgePunch =
    rule?.canEdgePunch !== false &&
    punches.length > 0;

  const showEdgeThickness =
    rule?.showEdgeThickness === true;

  // -----------------------------------------
  // مقادیر انتخاب‌شده
  // -----------------------------------------

  // const brandName = useWatch({
  //   control,
  //   name: "modules.edge.brandName",
  // });

  const edgeColor = useWatch({
    control,
    name: "modules.edge.edgeColor",
  });

  const secondEdgeColor = useWatch({
    control,
    name: "modules.edge.secondEdgeColor",
  });

  const edgeThickness = useWatch({
    control,
    name: "modules.edge.edgeThickness",
  });

  const edgeSize = useWatch({
    control,
    name: "modules.edge.edgeSize",
  });

  const enablePunch = useWatch({
    control,
    name: "modules.edge.enablePunch",
  });

  const punchId = useWatch({
    control,
    name: "modules.edge.punchId",
  });

  // -----------------------------------------
  // دریافت گزینه‌های لبه از API
  // -----------------------------------------

  const {
    data: edgeOptionsResponse,
    isFetching: isEdgeOptionsFetching,
  } = useEdgeOptions({
    category,
    // brandName: brandNames[0],
    edgeColor,
    edgeColor2: requiresSecondColor
      ? secondEdgeColor
      : null,
    edgeThickness:
      showEdgeThickness && edgeThickness
        ? Number(edgeThickness)
        : null,
    edgeSize: edgeSize
      ? Number(edgeSize)
      : null,
  });

  const options = edgeOptionsResponse?.data;

  // const brandNames = options?.brandNames ?? [];
  const edgeColors = options?.edgeColors ?? [];
  const edgeColors2 = options?.edgeColors2 ?? [];
  const edgeThicknesses =
    options?.edgeThicknesses ?? [];
  const edgeSizes = options?.edgeSizes ?? [];

  // -----------------------------------------
  // پاک‌سازی رنگ دوم در صورت عدم نیاز
  // -----------------------------------------

  useEffect(() => {
    if (requiresSecondColor) return;

    const path =
      "modules.edge.secondEdgeColor" as const;

    if (getValues(path) != null) {
      setValue(path, null, {
        shouldValidate: false,
        shouldDirty: false,
      });
    }

    clearErrors(path);
  }, [
    requiresSecondColor,
    getValues,
    setValue,
    clearErrors,
  ]);

  // -----------------------------------------
  // پاک‌سازی ضخامت در دسته‌های غیرمجاز
  // -----------------------------------------

  useEffect(() => {
    if (showEdgeThickness) return;

    const path =
      "modules.edge.edgeThickness" as const;

    if (getValues(path) != null) {
      setValue(path, null, {
        shouldDirty: false,
        shouldValidate: false,
      });
    }

    clearErrors(path);
  }, [
    showEdgeThickness,
    getValues,
    setValue,
    clearErrors,
  ]);

  // -----------------------------------------
  // بررسی اعتبار گزینه‌های انتخاب‌شده
  // -----------------------------------------

  useEffect(() => {
    // تا دریافت پاسخ معتبر، چیزی پاک نشود
    if (!options || isEdgeOptionsFetching) {
      return;
    }

    const validateSelection = (
      field:
        | "brandName"
        | "edgeColor"
        | "secondEdgeColor"
        | "edgeThickness"
        | "edgeSize",
      availableValues: (string | number)[]
    ) => {
      const path = `modules.edge.${field}` as const;

      const currentValue = getValues(path);

      if (
        currentValue == null ||
        currentValue === ""
      ) {
        return;
      }

      const isValid = availableValues.some(
        (value) =>
          String(value) === String(currentValue)
      );

      if (!isValid) {
        setValue(path, null, {
          shouldDirty: true,
          shouldValidate: false,
        });

        clearErrors(path);
      }
    };

    validateSelection(
      "brandName",
      options.brandNames
    );

    validateSelection(
      "edgeColor",
      options.edgeColors
    );

    if (requiresSecondColor) {
      validateSelection(
        "secondEdgeColor",
        options.edgeColors2
      );
    }

    if (showEdgeThickness) {
      validateSelection(
        "edgeThickness",
        options.edgeThicknesses
      );
    }

    validateSelection(
      "edgeSize",
      options.edgeSizes
    );
  }, [
    options,
    isEdgeOptionsFetching,
    requiresSecondColor,
    showEdgeThickness,
    getValues,
    setValue,
    clearErrors,
  ]);

  // -----------------------------------------
  // مدیریت پانچ لبه
  // -----------------------------------------

  useEffect(() => {
    const enablePath =
      "modules.edge.enablePunch" as const;

    const punchPath =
      "modules.edge.punchId" as const;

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
      (item) =>
        String(item.id) === String(punchId)
    );

    if (isValid) return;

    // انتخاب پانچ پیش‌فرض
    const defaultPunch = punches.find(
      (item) => item.isDefault
    );

    const nextPunchId = defaultPunch
      ? String(defaultPunch.id)
      : null;

    if (punchId !== nextPunchId) {
      setValue(punchPath, nextPunchId, {
        shouldValidate: false,
        shouldDirty: false,
      });
    }
  }, [
    canEdgePunch,
    enablePunch,
    punchId,
    punches,
    getValues,
    setValue,
    clearErrors,
  ]);

  // -----------------------------------------
  // گزینه‌های پانچ
  // -----------------------------------------

  const punchItems = punches.map((item) => ({
    id: String(item.id),
    label:
      `${item.edgePunchTitle} - ${item.edgePunchModel}`,
  }));

  // -----------------------------------------
  // Render
  // -----------------------------------------

  return (
    <div className="flex flex-col gap-16x">
      <div className="grid grid-cols-1 gap-16x md:grid-cols-2">

        {/* برند لبه */}
        <RField
          name="modules.edge.brandName"
          label="برند لبه"
          Component={ComboboxById}
          items={toItems(brandNames)}
          validate={validators.required}
          portal
          size="sm"
        />

        {/* رنگ اول لبه */}
        <RField
          name="modules.edge.edgeColor"
          label={
            requiresSecondColor
              ? "رنگ اول لبه"
              : "رنگ لبه"
          }
          Component={ComboboxById}
          items={toItems(edgeColors)}
          validate={validators.required}
          portal
          size="sm"
        />

        {/* رنگ دوم لبه */}
        {requiresSecondColor && (
          <RField
            name="modules.edge.secondEdgeColor"
            label="رنگ دوم لبه"
            Component={ComboboxById}
            items={toItems(edgeColors2)}
            validate={validators.required}
            isDisabled={edgeColors2.length === 0}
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
            items={toItems(edgeThicknesses)}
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
          items={toItems(edgeSizes)}
          validate={validators.required}
          portal
          size="sm"
        />

      </div>

      {/* فعال‌سازی پانچ لبه */}
      {canEdgePunch && (
        <div className="flex flex-col gap-8x">

          <RField
            name="modules.edge.enablePunch"
            label="آیا نیاز به پانچ لبه دارید؟"
            Component={Checkbox}
          />

          {enablePunch && (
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
      )}
    </div>
  );
};

export default EdgeModule;
