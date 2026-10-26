
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { SummaryRow } from "@/modules/dashboard/pricing/form/components/SummaryRow";

const METAL_BASE_CATEGORIES = [
  "SimpleIron",
  "RingIron",
  "VacuumIronRing",
  "SimpleSteel",
  "RingSteel",
  "VacuumSteelRing",
];

const MetalBaseSummary = () => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const metalBase = useWatch({
    control,
    name: "modules.metalBase",
  });

  const category = boardType?.id;

  // فقط برای دسته‌های آهنی و استیل
  if (
    !category ||
    !METAL_BASE_CATEGORIES.includes(category) ||
    !metalBase?.enabled
  ) {
    return null;
  }

  const hasSelection =
    metalBase.baseType != null ||
    metalBase.baseHeight != null;

  if (!hasSelection) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
      <h6 className="heading-b6 text-font-default">
        مشخصات پایه فلزی
      </h6>

      <div className="flex flex-col gap-12x">
        <SummaryRow
          label="نوع پایه"
          value={metalBase.baseType}
        />

        <SummaryRow
          label="ارتفاع پایه"
          value={
            metalBase.baseHeight != null &&
            metalBase.baseHeight !== ""
              ? metalBase.baseHeight
              : null
          }
        />
      </div>
    </div>
  );
};

export default MetalBaseSummary;
