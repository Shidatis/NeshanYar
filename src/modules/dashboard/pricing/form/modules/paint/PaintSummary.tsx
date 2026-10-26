
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { SummaryRow } from "@/modules/dashboard/pricing/form/components/SummaryRow";

const IRON_CATEGORIES = [
  "SimpleIron",
  "RingIron",
  "VacuumIronRing",
];

const PaintSummary = () => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const paint = useWatch({
    control,
    name: "modules.paint",
  });

  const category = boardType?.id;

  // فقط برای دسته‌های آهنی
  if (
    !category ||
    !IRON_CATEGORIES.includes(category) ||
    !paint?.enabled ||
    !paint.color
  ) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
      <h6 className="heading-b6 text-font-default">
        مشخصات رنگ
      </h6>

      <div className="flex flex-col gap-12x">
        <SummaryRow
          label="رنگ"
          value={paint.color}
        />
      </div>
    </div>
  );
};

export default PaintSummary;
