"use client";
import { useFormContext, useWatch } from "react-hook-form";

import Button from "st/components/Button";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import MaterialSummary from "@/modules/dashboard/pricing/form/modules/material/MaterialSummary";
import EdgeSummary from "@/modules/dashboard/pricing/form/modules/edge/EdgeSummary";
import type { PricingConfigData } from "@/modules/dashboard/pricing/form/PricingForm.types";
import PvcSummary from "@/modules/dashboard/pricing/form/modules/pvc/PvcSummary";
import SmdSummary from "@/modules/dashboard/pricing/form/modules/smd/SmdSummary";
import CrystalSummary from "@/modules/dashboard/pricing/form/modules/crystal/CrystalSummary";
import MetalBaseSummary from "@/modules/dashboard/pricing/form/modules/metalBase/MetalBaseSummary";
import PaintSummary from "@/modules/dashboard/pricing/form/modules/paint/PaintSummary";
import PowerSummary from "@/modules/dashboard/pricing/form/modules/power/PowerSummary";
import { SummaryRow } from "./SummaryRow";

type Props = {
  config: PricingConfigData | null;
  isPending: boolean;
  submitBlockReason: string | null;
  onClearForm: () => void;
  isEditMode?: boolean;
};
const OrderDetails = ({
  config,
  isPending,
  submitBlockReason,
  onClearForm,
  isEditMode = false,
}: Props) => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const layerMode = useWatch({
    control,
    name: "layerMode",
  });

  const layerModeLabel =
    layerMode === "Double"
      ? "دولایه"
      : layerMode === "Single"
        ? "تک‌لایه"
        : "انتخاب نشده";

  const enabledCutGlue = useWatch({
    control,
    name: "enableCutGlue",
  });

  return (
    <div className="gap-8x rounded-12r p-24x bg-surface-default sticky top-0 flex h-fit w-full flex-col xl:w-[380px] xl:shrink-0">
      {/* عنوان */}
      <div className="gap-4x pb-12x border-border-subtle flex flex-col border-b">
        <h6 className="heading-b6 text-font-default">خلاصه مشخصات تابلو</h6>

        <p className="body-base text-font-neutral">قیمت بر اساس مشخصات فعلی</p>
      </div>

      {/* مشخصات کلی */}
      <div className="gap-12x py-12x flex flex-col">
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">نوع تابلو</span>

          <span className="body-base text-font-default">
            {boardType?.label ?? "انتخاب نشده"}
          </span>
        </div>

        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">مدل اجرا</span>

          <span className="body-base text-font-default">{layerModeLabel}</span>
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
      <PowerSummary />
      {boardType?.id === "Cut" && (
        <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t">
          <h6 className="heading-b6 text-font-default">مشخصات برش</h6>

          {enabledCutGlue && (
            <div className="gap-12x flex flex-col">
              <SummaryRow
                label="چسب شود؟"
                value={enabledCutGlue ? "بله" : "خیر"}
              />
            </div>
          )}
        </div>
      )}
      <div className="bg-surface-default sticky bottom-0 z-10 ">
        <div className="gap-8x pt-16x border-border-subtle bg-surface-defaultWhite flex flex-col border-t border-dashed">
          {submitBlockReason && (
            <p className="body-base text-font-neutral">{submitBlockReason}</p>
          )}

          <div className=" gap-8x px-8x flex flex-col justify-between md:flex-row md:items-center">
            <Button
              type="button"
              onPress={onClearForm}
              isDisabled={isPending}
              variant="outlined"
              color="ghost"
              className="w-full lg:w-full"
            >
              پاک کردن اطلاعات
            </Button>
            <Button
              type="submit"
              className="w-full lg:w-full"
              isPending={isPending}
              isDisabled={!!submitBlockReason || isPending}
            >
              {isEditMode ? "به‌روزرسانی پیش‌فاکتور" : "افزودن به پیش‌فاکتور"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
