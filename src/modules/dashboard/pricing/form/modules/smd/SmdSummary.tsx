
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

const SMD_CATEGORIES = [
  "Chanelium",
  "Swedish",
  "SwedishMax",
  "Plastic",
];

const hasValue = (value: unknown) =>
  value != null && value !== "";

const SmdSummary = ({ config }: Props) => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const needPVC = useWatch({
    control,
    name: "modules.pvc.needPVC",
  });

  const smd = useWatch({
    control,
    name: "modules.smd",
  });

  const category = boardType?.id;

  // بررسی دسته‌بندی و فعال‌بودن PVC
  if (
    !config ||
    !category ||
    !SMD_CATEGORIES.includes(category) ||
    !needPVC ||
    !smd
  ) {
    return null;
  }

  const showFront =
    config.smdAllowsFront === true &&
    smd.front.enabled === true;

  const showBack =
    smd.back.enabled === true;

  // اگر هیچ نوری فعال نباشد
  if (!showFront && !showBack) {
    return null;
  }

  const renderLight = (
    light: typeof smd.front,
    title: string
  ) => {
    const isSingle = light.qualityName === "تکرنگ";
    const isCombined = light.qualityName === "ترکیبی";

    const showFirstColor = isSingle || isCombined;
    const showSecondColor = isCombined;

    const hasSelection = [
      light.brandName,
      light.qualityName,
      showFirstColor ? light.firstColor : null,
      showSecondColor ? light.secondColor : null,
    ].some(hasValue);

    if (!hasSelection) return null;

    return (
      <div className="flex flex-col gap-12x">
        <h6 className="body-base font-semibold text-font-default">
          {title}
        </h6>

        <SummaryRow
          label="برند SMD"
          value={light.brandName}
        />

        <SummaryRow
          label="نوع نور"
          value={light.qualityName}
        />

        {showFirstColor && (
          <SummaryRow
            label={isCombined ? "رنگ اول" : "رنگ نور"}
            value={light.firstColor}
          />
        )}

        {showSecondColor && (
          <SummaryRow
            label="رنگ دوم"
            value={light.secondColor}
          />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
      <h6 className="heading-b6 text-font-default">
        مشخصات SMD
      </h6>

      <div className="flex flex-col gap-16x">
        {showFront &&
          renderLight(smd.front, "نور جلوی کار")}

        {showBack &&
          renderLight(smd.back, "بک‌لایت")}
      </div>
    </div>
  );
};

export default SmdSummary;
