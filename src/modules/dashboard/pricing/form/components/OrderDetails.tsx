
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import Button from "st/components/Button";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import MaterialSummary from "@/modules/dashboard/pricing/form/modules/material/MaterialSummary";
import EdgeSummary from "@/modules/dashboard/pricing/form/modules/edge/EdgeSummary";
import type { PricingConfigData } from "@/modules/dashboard/pricing/form/PricingForm.types";
import PvcSummary from "../modules/pvc/PvcSummary";
import SmdSummary from "../modules/smd/SmdSummary";
import CrystalSummary from "../modules/crystal/CrystalSummary";
import MetalBaseSummary from "../modules/metalBase/MetalBaseSummary";
import PaintSummary from "../modules/paint/PaintSummary";

type Props = {
  config: PricingConfigData | null;
  isPending: boolean;
};
const OrderDetails = ({ config, isPending }: Props) => {
  const { control, reset } =
    useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const layerMode = useWatch({
    control,
    name: "layerMode",
  });

  const onResetForm = () => {
    reset();
  };

  const layerModeLabel =
    layerMode === "Double"
      ? "دولایه"
      : layerMode === "Single"
        ? "تک‌لایه"
        : "انتخاب نشده";

  return (
    <div className="flex flex-col gap-8x rounded-12r p-24x bg-surface-default sticky top-0 h-fit">

      {/* عنوان */}
      <div className="flex flex-col gap-4x pb-12x border-b border-border-subtle">
        <h6 className="heading-b6 text-font-default">
          خلاصه مشخصات تابلو
        </h6>

        <p className="body-base text-font-neutral">
          قیمت بر اساس مشخصات فعلی
        </p>
      </div>

      {/* مشخصات کلی */}
      <div className="flex flex-col gap-12x py-12x">

        <div className="flex items-center justify-between gap-8x">
          <span className="body-base text-font-neutral">
            نوع تابلو
          </span>

          <span className="body-base text-font-default">
            {boardType?.label ?? "انتخاب نشده"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-8x">
          <span className="body-base text-font-neutral">
            مدل اجرا
          </span>

          <span className="body-base text-font-default">
            {layerModeLabel}
          </span>
        </div>

      </div>

      {/* محل نمایش MaterialSummary و EdgeSummary */}
      <EdgeSummary config={config} />
      <MaterialSummary config={config} />
      <PvcSummary config={config} />
      <SmdSummary config={config} />
      <CrystalSummary />
      <PaintSummary />
      <MetalBaseSummary />
      {/* دکمه‌ها */}
      <div className="flex flex-col gap-16x pt-12x border-t border-border-subtle border-dashed md:flex-row-reverse md:items-center sticky bottom-0">

        <Button
          type="submit"
          className="md:w-full"
          isPending={isPending}
        >
          افزودن به پیش‌فاکتور
        </Button>

        <Button
          onPress={onResetForm}
          variant="outlined"
          color="ghost"
          className="md:w-full"
        >
          پاک کردن اطلاعات
        </Button>

      </div>

    </div>
  );
};

export default OrderDetails;
