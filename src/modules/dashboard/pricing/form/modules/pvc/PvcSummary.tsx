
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

  if (!category || !pvc) {
    return null;
  }

  const showMainPvc =
    !!config?.pvc &&
    pvc.needPVC === true &&
    [pvc.brandName, pvc.thickness].some(hasValue);

  const backlight = pvc.backlight;
  const showBacklight =
    backlight?.enabled === true &&
    [
      backlight.brandName,
      backlight.thickness,
      backlight.margin,
    ].some(hasValue);

  if (!showMainPvc && !showBacklight) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
      <h6 className="heading-b6 text-font-default">
        مشخصات PVC
      </h6>

      <div className="flex flex-col gap-16x">
        {showMainPvc && (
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
        )}

        {showBacklight && backlight && (
          <div className="flex flex-col gap-12x">
            <h6 className="body-base font-semibold text-font-default">
              PVC بکلایت
            </h6>

            <SummaryRow
              label="برند PVC"
              value={backlight.brandName}
            />

            <SummaryRow
              label="ضخامت PVC"
              value={
                hasValue(backlight.thickness)
                  ? `${backlight.thickness} میلی‌متر`
                  : null
              }
            />

            <SummaryRow
              label="حاشیه بکلایت"
              value={
                hasValue(backlight.margin)
                  ? backlight.margin
                  : null
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default PvcSummary;
