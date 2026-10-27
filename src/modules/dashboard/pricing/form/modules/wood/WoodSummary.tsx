
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "../../PricingForm.types";
import { SummaryRow } from "../../components/SummaryRow";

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
  
  const canUseWood = [
    "VacuumIronRing",
    "VacuumSteelRing",
  ].includes(boardType?.id ?? "");
  
  if (!canUseWood || !wood?.thickness) return null;

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
      <h6 className="heading-b6 text-font-default">
        مشخصات چوب
      </h6>

      <div className="flex flex-col gap-12x">
        {/* <SummaryRow
          label="برند چوب"
          value={wood.brandName}
        /> */}

        <SummaryRow
          label="ضخامت چوب"
          value={
            wood.thickness
              ? `${wood.thickness} میلی‌متر`
              : null
          }
        />
      </div>
    </div>
  );
};

export default WoodSummary;
