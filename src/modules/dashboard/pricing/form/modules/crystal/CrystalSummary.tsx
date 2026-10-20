
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { SummaryRow } from "@/modules/dashboard/pricing/form/components/SummaryRow";

const DISABLED_CATEGORIES = [
  "SimpleIron",
  "SimpleSteel",
  "Cut",
];

const CrystalSummary = () => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const crystal = useWatch({
    control,
    name: "modules.crystal",
  });

  const category = boardType?.id;

  // عدم نمایش برای دسته‌های غیرمجاز
  if (
    !category ||
    DISABLED_CATEGORIES.includes(category) ||
    !crystal?.enabled
  ) {
    return null;
  }

  // عدم نمایش در صورت نبود اطلاعات انتخاب‌شده
  const hasSelection =
    !!crystal.model || !!crystal.color;

  if (!hasSelection) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
      <h6 className="heading-b6 text-font-default">
        مشخصات کریستال
      </h6>

      <div className="flex flex-col gap-12x">
        <SummaryRow
          label="مدل کریستال"
          value={crystal.model}
        />

        <SummaryRow
          label="رنگ کریستال"
          value={crystal.color}
        />
      </div>
    </div>
  );
};

export default CrystalSummary;
