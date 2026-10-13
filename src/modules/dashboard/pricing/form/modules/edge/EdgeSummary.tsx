
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type {
  PricingFormValues,
  PricingConfigData,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getMaterialCategoryRule } from "@/modules/dashboard/pricing/form/modules/material/MaterialRules";

type Props = {
  config: PricingConfigData | null;
};

type SummaryRowProps = {
  label: string;
  value: string | number | null | undefined;
};

const hasValue = (v: unknown) => v != null && v !== "";

const SummaryRow = ({
  label,
  value,
}: SummaryRowProps) => {
  if (!hasValue(value)) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-8x">
      <span className="body-base text-font-neutral">
        {label}
      </span>

      <span className="body-base text-font-default text-left">
        {value}
      </span>
    </div>
  );
};

const EdgeSummary = ({ config }: Props) => {
  const { control } =
    useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const edge = useWatch({
    control,
    name: "modules.edge",
  });

  const category = boardType?.id;
  const rule = getMaterialCategoryRule(category);

  // اگر این دسته ماژول لبه نداشته باشد
  if (!config?.edge || !edge || !category) {
    return null;
  }

  // ضخامت لبه فقط برای فلزات
  const showEdgeThickness =
    rule?.showEdgeThickness === true;

  // پانچ لبه برای دسته‌های مجاز
  const canEdgePunch =
    rule?.canEdgePunch !== false &&
    (config.edgePunches?.length ?? 0) > 0;

  const punch = config.edgePunches?.find(
    (item) =>
      String(item.id) === String(edge.punchId)
  );

  const punchLabel =
    edge.enablePunch && canEdgePunch && punch
      ? `${punch.edgePunchTitle} - ${punch.edgePunchModel}`
      : null;

  const edgeSize =
    edge.edgeSize != null && edge.edgeSize !== ""
      ? edge.edgeSize
      : null;

  const hasEdgeSelection =
    [
      edge.brandName,
      edge.edgeColor,
      edge.secondEdgeColor,
      edge.edgeThickness,
      edgeSize,
    ].some(hasValue) ||
    (edge.enablePunch && !!punch);

  if (!hasEdgeSelection) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">

      <h6 className="heading-b6 text-font-default">
        مشخصات لبه
      </h6>

      <div className="flex flex-col gap-12x">

        <SummaryRow
          label="برند لبه"
          value={edge.brandName}
        />

        <SummaryRow
          label={
            config.edgeRequiresSecondColor
              ? "رنگ اول لبه"
              : "رنگ لبه"
          }
          value={edge.edgeColor}
        />

        {/* رنگ دوم فقط در صورت نیاز */}
        {config.edgeRequiresSecondColor && (
          <SummaryRow
            label="رنگ دوم لبه"
            value={edge.secondEdgeColor}
          />
        )}

        {/* ضخامت فقط برای دسته‌های فلزی */}
        {showEdgeThickness && (
          <SummaryRow
            label="ضخامت لبه"
            value={edge.edgeThickness}
          />
        )}

        <SummaryRow
          label="سایز لبه"
          value={edgeSize}
        />

        {/* پانچ لبه */}
        {canEdgePunch && (
          <SummaryRow
            label="پانچ لبه"
            value={punchLabel}
          />
        )}

      </div>
    </div>
  );
};

export default EdgeSummary;
