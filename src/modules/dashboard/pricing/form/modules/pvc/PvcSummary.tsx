
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type {
  PricingFormValues,
  PricingConfigData,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import { SummaryRow } from "@/modules/dashboard/pricing/form/components/SummaryRow";

type Props = {
  config: PricingConfigData | null;
};

const hasValue = (value: unknown) =>
  value != null && value !== "";

const PVC_CATEGORIES = [
  "Chanelium",
  "Swedish",
  "SwedishMax",
  "Plastic",
];

const PvcSummary = ({ config }: Props) => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const pvc = useWatch({
    control,
    name: "modules.pvc",
  });

  const category = boardType?.id;

  // دسته‌های مجاز و فعال بودن PVC
  if (
    !config?.pvc ||
    !pvc?.needPVC ||
    !category ||
    !PVC_CATEGORIES.includes(category)
  ) {
    return null;
  }

  // بررسی اینکه مقداری انتخاب شده باشد
  const hasPvcSelection = [
    pvc.brandName,
    pvc.thickness,
  ].some(hasValue);

  if (!hasPvcSelection) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
      <h6 className="heading-b6 text-font-default">
        PVC
      </h6>

      <div className="flex flex-col gap-12x">
        <SummaryRow
          label="برند PVC"
          value={pvc.brandName}
        />

        <SummaryRow
          label="ضخامت PVC"
          value={
            hasValue(pvc.thickness)
              ? `${pvc.thickness} میلی‌متر`
              : null
          }
        />
      </div>
    </div>
  );
};

export default PvcSummary;
