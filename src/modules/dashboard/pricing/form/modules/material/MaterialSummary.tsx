
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import type {
  PricingFormValues,
  PricingConfigData,
  PunchOption,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import { getMaterialCategoryRule } from "@/modules/dashboard/pricing/form/modules/material/MaterialRules";

type Props = {
  config: PricingConfigData | null;
};

type LayerValues =
  PricingFormValues["modules"]["material"]["layer1"];

const getPunchLabel = (
  punchId: string | null,
  punches: PunchOption[]
): string | null => {
  if (!punchId) return null;

  const punch = punches.find(
    (item) => String(item.id) === String(punchId)
  );

  return punch
    ? `${punch.materialName} - ${punch.punchModel}`
    : null;
};

const isLayerSelected = (values?: LayerValues) =>
  !!values &&
  (!!values.material?.materialName ||
    !!values.material?.brandName ||
    !!values.material?.materialColor ||
    !!values.material?.materialThickness ||
    (values.enablePunch && !!values.punchId));

const SummaryRow = ({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) => {
  if (value === null || value === undefined || value === "") {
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

const LayerSummary = ({
  title,
  values,
  punches,
  canPunch,
  showThickness,
}: {
  title: string;
  values: LayerValues;
  punches: PunchOption[];
  canPunch: boolean;
  showThickness: boolean;
}) => {
  if (!isLayerSelected(values)) return null;

  const material = values.material;
  const isPlexi = material.materialName === "پلکسی";

  const punchLabel = values.enablePunch
    ? getPunchLabel(values.punchId, punches)
    : null;

  return (
    <div className="flex flex-col gap-12x">
      <h6 className="heading-b6 text-font-default">
        {title}
      </h6>

      <SummaryRow
        label="جنس"
        value={material.materialName}
      />

      <SummaryRow
        label="برند"
        value={material.brandName}
      />

      <SummaryRow
        label="رنگ"
        value={
          isPlexi
            ? "قرمز"
            : material.materialColor
        }
      />

      {(showThickness || isPlexi) && (
        <SummaryRow
          label="ضخامت"
          value={
            isPlexi
              ? "2.8"
              : material.materialThickness
          }
        />
      )}

      {canPunch && (
        <SummaryRow
          label="پانچ"
          value={punchLabel}
        />
      )}
    </div>
  );
};

const MaterialSummary = ({ config }: Props) => {
  const { control } =
    useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const layerMode = useWatch({
    control,
    name: "layerMode",
  });

  const material = useWatch({
    control,
    name: "modules.material",
  });

  const category = boardType?.id;
  const rule = getMaterialCategoryRule(category);

  const effectiveLayerMode =
    rule?.fixedLayerMode ?? layerMode;

  if (!material || !category) return null;

  const canMaterialPunch =
    rule?.canMaterialPunch !== false;

  const layer1Punches =
    config?.layer1?.punches ?? [];

  const layer2Punches =
    config?.layer2?.punches ?? [];

  const layer1Selected = isLayerSelected(material.layer1);
  const layer2Selected =
    effectiveLayerMode === "Double" &&
    isLayerSelected(material.layer2);
  const hasWood =
    rule?.showWoodThickness === true &&
    !!material.woodThickness;

  if (!layer1Selected && !layer2Selected && !hasWood) {
    return null;
  }

  return (
    <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">

      <LayerSummary
        title="لایه اول"
        values={material.layer1}
        punches={layer1Punches}
        canPunch={canMaterialPunch}
        showThickness={
          rule?.showLayer1Thickness === true
        }
      />

      {layer1Selected && layer2Selected && (
        <div className="border-t border-border-subtle border-dashed" />
      )}

      {effectiveLayerMode === "Double" && (
        <LayerSummary
          title="لایه دوم"
          values={material.layer2}
          punches={layer2Punches}
          canPunch={canMaterialPunch}
          showThickness={
            rule?.showLayer2Thickness === true
          }
        />
      )}

      {rule?.showWoodThickness && (
        <SummaryRow
          label="ضخامت چوب"
          value={material.woodThickness}
        />
      )}

    </div>
  );
};

export default MaterialSummary;
