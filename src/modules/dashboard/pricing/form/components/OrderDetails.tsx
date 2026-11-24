"use client";

import { useEffect, useRef, useState } from "react";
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
import { cn } from "st/utils/utils";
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

  // تشخیص اینکه نوار دکمه‌ها در حالت sticky است یا نه
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);
  const enabledCutGlue = useWatch({
    control,
    name: "enableCutGlue",
  });
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // sentinel پایین‌تر از ویوپورت است => نوار دکمه‌ها چسبیده است
        setIsStuck(!entry.isIntersecting && entry.boundingClientRect.top > 0);
      },
      { threshold: 0 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="gap-8x rounded-12r p-24x bg-surface-default sticky top-0 flex h-fit flex-col">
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

      {/* نوار عملیات */}
      <div
        className={cn(
          "-mx-24x -mb-24x px-24x pb-24x",
          "sticky bottom-0 z-10",
          "bg-surface-default rounded-b-12r",
          "transition-shadow duration-200",
          isStuck && "shadow-md",
        )}
      >
        <div className="gap-8x p-16x border-border-subtle flex flex-col border-t border-dashed">
          {submitBlockReason && (
            <p className="body-base text-font-neutral">{submitBlockReason}</p>
          )}

          <div className="gap-16x flex flex-col md:flex-row-reverse md:items-center">
            <Button
              type="submit"
              className="md:w-full"
              isPending={isPending}
              isDisabled={!!submitBlockReason || isPending}
            >
              {isEditMode ? "به‌روزرسانی پیش‌فاکتور" : "افزودن به پیش‌فاکتور"}
            </Button>

            <Button
              onPress={onClearForm}
              isDisabled={isPending}
              variant="outlined"
              color="ghost"
              className="md:w-full"
            >
              پاک کردن اطلاعات
            </Button>
          </div>
        </div>
      </div>

      {/* sentinel: دقیقاً بعد از نوار دکمه‌ها */}
      <div ref={sentinelRef} aria-hidden className="h-px" />
    </div>
  );
};

export default OrderDetails;
