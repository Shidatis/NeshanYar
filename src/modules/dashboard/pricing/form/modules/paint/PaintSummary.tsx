
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { SummaryRow } from "@/modules/dashboard/pricing/form/components/SummaryRow";

import { canUsePaint } from "./Paint.payload";

const PaintSummary = () => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const cutMaterialName = useWatch({
    control,
    name: "modules.material.layer1.material.materialName",
  });
  const paint = useWatch({
    control,
    name: "modules.paint",
  });

  const category = boardType?.id;

  if (
    !canUsePaint(category, cutMaterialName) ||
    paint?.enabled !== true ||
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
