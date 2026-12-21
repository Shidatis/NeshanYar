"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import { SummaryRow } from "@/modules/dashboard/pricing/form/components/SummaryRow";

const PowerSummary = () => {
  const { control } = useFormContext<PricingFormValues>();

  const power = useWatch({
    control,
    name: "modules.power",
  });

  if (!power?.enabled || !power.qualityFactor) return null;

  return (
    <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t">
      <h6 className="heading-b6 text-font-default">مشخصات پاور</h6>

      <div className="gap-12x flex flex-col">
        <SummaryRow label="کیفیت پاور" value={power.qualityFactor} />
      </div>
    </div>
  );
};

export default PowerSummary;
