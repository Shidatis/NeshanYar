
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

import { SummaryRow } from "@/modules/dashboard/pricing/form/components/SummaryRow";

const METAL_BASE_CATEGORIES = [
  "SimpleIron",
  "RingIron",
  "VacuumIronRing",
  "SimpleSteel",
  "RingSteel",
  "VacuumSteelRing",
];

const hasValue = (value: unknown) =>
  value != null && value !== "";

const MetalBaseSummary = () => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const metalBase = useWatch({
    control,
    name: "modules.metalBase",
  });

  const category = boardType?.id ?? "";

  const canUseMetalBase =
    METAL_BASE_CATEGORIES.includes(category);

  if (!canUseMetalBase || !metalBase) {
    return null;
  }

  const showBase = metalBase.enabled === true;

  const showDoughy =
    metalBase.doughy?.enabled === true;

  const showDoubleEdgeRing =
    (category === "RingIron" || category === "RingSteel") &&
    metalBase.doubleEdgeRing?.enabled === true;

  const showMetalPlastic =
    metalBase.metalPlastic?.enabled === true;

  if (!showBase && !showDoughy && !showDoubleEdgeRing && !showMetalPlastic) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
      <h6 className="heading-b6 text-font-default">
        مشخصات فلز
      </h6>

      <div className="flex flex-col gap-16x">

        {/* پایه فلزی */}
        {showBase && (
          <div className="flex flex-col gap-12x">
            <h6 className="body-base font-semibold text-font-default">
              پایه فلزی
            </h6>

            <SummaryRow
              label="نوع پایه"
              value={metalBase.baseType}
            />

            <SummaryRow
              label="ارتفاع پایه"
              value={`${metalBase.baseHeight} میلی‌متر`}
            />
          </div>
        )}

        {/* دوغی */}
        {showDoughy && (
          <div className="flex flex-col gap-12x">
            <h6 className="body-base font-semibold text-font-default">
              دوغی
            </h6>

            <SummaryRow
              label="برند دوغی"
              value={metalBase.doughy.brandName}
            />

            <SummaryRow
              label="ضخامت دوغی"
              value={
                hasValue(metalBase.doughy.thickness)
                  ? `${metalBase.doughy.thickness} میلی‌متر`
                  : null
              }
            />

            {metalBase.doughy.margin && <SummaryRow
              label="حاشیه دوغی"
              value={`${metalBase.doughy.margin} میلی‌متر`}
            />}
          </div>
        )}

        {/* رینگی دو لبه */}
        {showDoubleEdgeRing && (
          <div className="flex flex-col gap-12x">
            <h6 className="body-base font-semibold text-font-default">
              رینگی دو لبه
            </h6>

            <SummaryRow
              label="سایز رینگی دو لبه"
              value={`${metalBase.doubleEdgeRing.edgeSize} میلی‌متر`}
            />
          </div>
        )}
        {showMetalPlastic && (
          <div className="flex flex-col gap-12x">
            <h6 className="body-base font-semibold text-font-default">
              {`${category.includes("Iron") ? "آهن" : "استیل"} پلاست`}
            </h6>

            {metalBase.metalPlastic.brandName && <SummaryRow
                label="برند پلاستیک"
                value={metalBase.metalPlastic.brandName}
              />}
            {metalBase.metalPlastic.edgeColor && <SummaryRow
                label="رنگ لبه پلاستیک"
                value={metalBase.metalPlastic.edgeColor}
              />}
            {metalBase.metalPlastic.edgeSize && <SummaryRow
                label="سایز لبه پلاستیک"
                value={`${metalBase.metalPlastic.edgeSize} میلی‌متر`}
              />}
          </div>
        )}
      </div>
    </div>
  );
};

export default MetalBaseSummary;
