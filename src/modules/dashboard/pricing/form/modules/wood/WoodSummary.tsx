"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import {
  formatSummaryValue,
  SummaryRow,
} from "@/modules/dashboard/pricing/form/components/SummaryRow";

const WoodSummary = () => {
  const { control } = useFormContext<PricingFormValues>();

  const wood = useWatch({
    control,
    name: "modules.wood",
  });

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const canUseWood = ["VacuumIronRing", "VacuumSteelRing"].includes(
    boardType?.id ?? "",
  );

  if (!canUseWood || !wood?.thickness) return null;

  return (
    <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t">
      <h6 className="heading-b6 text-font-default">مشخصات چوب</h6>

      <div className="gap-12x flex flex-col">
        {/* <SummaryRow
          label="برند چوب"
          value={wood.brandName}
        /> */}

        <SummaryRow
          label="ضخامت چوب"
          value={formatSummaryValue(wood.thickness, "میلی‌متر")}
        />
      </div>
    </div>
  );
};

export default WoodSummary;
