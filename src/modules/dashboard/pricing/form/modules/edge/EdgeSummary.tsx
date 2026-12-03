"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type {
  PricingFormValues,
  PricingConfigData,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getMaterialCategoryRule } from "@/modules/dashboard/pricing/form/modules/material/MaterialRules";
import {
  formatSummaryValue,
  SummaryRow,
} from "@/modules/dashboard/pricing/form/components/SummaryRow";

type Props = {
  config: PricingConfigData | null;
};
const hasValue = (v: unknown) => v != null && v !== "";

const EdgeSummary = ({ config }: Props) => {
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const edge = useWatch({
    control,
    name: "modules.edge",
  });
  const punchInsteadOfScrew = useWatch({
    control,
    name: "punchInsteadOfScrew",
  });
  const category = boardType?.id;
  const rule = getMaterialCategoryRule(category);

  // اگر این دسته ماژول لبه نداشته باشد
  if (!config?.edge || !edge || !category) {
    return null;
  }

  // ضخامت لبه فقط برای فلزات
  const showEdgeThickness = rule?.showEdgeThickness === true;
  const showImplementationModel = rule?.showEdgeImplementationModel === true;

  // پانچ لبه برای دسته‌های مجاز
  const canEdgePunch =
    rule?.canEdgePunch !== false && (config.edgePunches?.length ?? 0) > 0;

  const punch = config.edgePunches?.find(
    (item) => String(item.id) === String(edge.punchId),
  );

  const punchLabel =
    edge.enablePunch && canEdgePunch && punch
      ? `${punch.edgePunchTitle} - ${punch.edgePunchModel}`
      : null;

  const edgeSize =
    edge.edgeSize != null && edge.edgeSize !== "" ? edge.edgeSize : null;

  const hasEdgeSelection =
    [
      edge.brandName,
      edge.edgeColor,
      edge.secondEdgeColor,
      edge.edgeThickness,
      edgeSize,
      edge.implementationModel,
      // punchInsteadOfScrew,
    ].some(hasValue) ||
    (edge.enablePunch && !!punch);

  if (!hasEdgeSelection) {
    return null;
  }

  return (
    <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t">
      <h6 className="heading-b6 text-font-default">مشخصات لبه</h6>

      <div className="gap-12x flex flex-col">
        <SummaryRow label="برند لبه" value={edge.brandName} />

        <SummaryRow
          label={config.edgeRequiresSecondColor ? "رنگ اول لبه" : "رنگ لبه"}
          value={edge.edgeColor}
        />

        {/* رنگ دوم فقط در صورت نیاز */}
        {config.edgeRequiresSecondColor && (
          <SummaryRow label="رنگ دوم لبه" value={edge.secondEdgeColor} />
        )}

        {/* ضخامت فقط برای دسته‌های فلزی */}
        {showEdgeThickness && (
          <SummaryRow
            label="ضخامت لبه"
            value={formatSummaryValue(edge.edgeThickness, "میلی‌متر")}
          />
        )}

        <SummaryRow
          label="سایز لبه"
          value={formatSummaryValue(edgeSize, "میلی‌متر")}
        />

        {showImplementationModel && (
          <SummaryRow
            label="مدل اجرای لبه"
            value={edge.implementationModel}
          />
        )}

        {/* پانچ لبه */}
        {canEdgePunch && <SummaryRow label="پانچ لبه" value={punchLabel} />}
        {canEdgePunch && (
          <SummaryRow
            label="جای پیچ پانچ شود"
            value={punchInsteadOfScrew ? "بله" : "خیر"}
          />
        )}
      </div>
    </div>
  );
};

export default EdgeSummary;
