
"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import type {
  LayerModeOption,
  PricingFormValues,
  PunchOption,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import MaterialLayerFields from "./MaterialLayerFields";
import { getMaterialCategoryRule } from "./MaterialRules";
import WoodModule from "../wood/WoodModule";

type Props = {
  category: string;
  layerModes: LayerModeOption[];
  punches: {
    layer1: PunchOption[];
    layer2: PunchOption[];
  };
};

const MaterialModule = ({
  category,
  layerModes,
  punches,
}: Props) => {
  const { control, getValues, setValue } =
    useFormContext<PricingFormValues>();

  const layerMode = useWatch({
    control,
    name: "layerMode",
  });

  const rule = getMaterialCategoryRule(category);

  const fixedLayerMode = rule?.fixedLayerMode;

  useEffect(() => {
    if (!fixedLayerMode) return;

    if (getValues("layerMode") !== fixedLayerMode) {
      setValue("layerMode", fixedLayerMode, {
        shouldValidate: true,
        shouldDirty: false,
      });
    }
  }, [fixedLayerMode, getValues, setValue]);

  const isValidLayerMode = layerModes.some(
    (item) => item.value === layerMode
  );

  const selectedLayerMode =
    fixedLayerMode ??
    (isValidLayerMode ? layerMode : null);

  useEffect(() => {
    if (selectedLayerMode !== "Single") return;

    const materialPath =
      "modules.material.layer2.material" as const;

    const current = getValues(materialPath);

    const hasMaterialValues =
      current?.materialName != null ||
      current?.brandName != null ||
      current?.materialColor != null ||
      current?.materialThickness != null;

    if (hasMaterialValues) {
      setValue(
        materialPath,
        {
          materialName: null,
          brandName: null,
          materialColor: null,
          materialThickness: null,
        },
        {
          shouldValidate: false,
          shouldDirty: false,
        }
      );
    }

    if (
      getValues("modules.material.layer2.enablePunch")
    ) {
      setValue(
        "modules.material.layer2.enablePunch",
        false,
        {
          shouldValidate: false,
          shouldDirty: false,
        }
      );
    }

    if (
      getValues("modules.material.layer2.punchId") != null
    ) {
      setValue(
        "modules.material.layer2.punchId",
        null,
        {
          shouldValidate: false,
          shouldDirty: false,
        }
      );
    }
  }, [selectedLayerMode, getValues, setValue]);
  const canUseWood = [
    "VacuumIronRing",
    "VacuumSteelRing",
  ].includes(category);
  return (
    <div className="flex flex-col gap-24x">
      <div className="grid grid-cols-1 gap-24x">
        {selectedLayerMode && (
          <MaterialLayerFields
            category={category}
            layer="layer1"
            layerMode={selectedLayerMode}
            fixedMaterialName={
              rule?.fixedMaterialNames.layer1
            }
            punches={punches.layer1}
          />
        )}

        {selectedLayerMode === "Double" && (
          <MaterialLayerFields
            category={category}
            layer="layer2"
            layerMode={selectedLayerMode}
            fixedMaterialName={
              rule?.fixedMaterialNames.layer2
            }
            punches={punches.layer2}
          />
        )}
      </div>

      {/* چوب فقط برای دسته‌های مجاز */}
      {canUseWood && selectedLayerMode && (
        <WoodModule />
      )}
    </div>
  );
};

export default MaterialModule;
