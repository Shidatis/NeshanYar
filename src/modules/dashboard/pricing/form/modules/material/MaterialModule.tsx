
"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import { validators } from "st/constants/validators";

import type {
  LayerModeOption,
  PricingFormValues,
  PunchOption,
} from "@/modules/dashboard/pricing/form/PricingForm.types";

import MaterialLayerFields from "./MaterialLayerFields";
import { getMaterialCategoryRule } from "./MaterialRules";
import { useMaterialOptions } from "./useMaterialOptions";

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

  // -----------------------------------------
  // قوانین دسته انتخاب‌شده
  // -----------------------------------------

  const rule = getMaterialCategoryRule(category);

  const fixedLayerMode = rule?.fixedLayerMode;

  const showWoodThickness = Boolean(
    rule?.showWoodThickness
  );

  // -----------------------------------------
  // اعمال حالت اجباری لایه‌ها
  // -----------------------------------------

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

  // -----------------------------------------
  // پاک‌سازی لایه دوم در حالت Single
  // -----------------------------------------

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

    // پاک‌سازی پانچ لایه دوم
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

  // -----------------------------------------
  // دریافت ضخامت چوب از API متریال
  // -----------------------------------------

  const woodThicknessQuery = useMaterialOptions(
    {
      category,
      layer: "layer1",
      layerMode: selectedLayerMode,
    },
    showWoodThickness && !!selectedLayerMode
  );

  const woodThicknesses = showWoodThickness
    ? woodThicknessQuery.data?.data?.woodThicknesses ?? []
    : [];

  // -----------------------------------------
  // Render
  // -----------------------------------------

  return (
    <div className="flex flex-col gap-24x">

      <div className="grid grid-cols-1 gap-24x">

        {/* لایه اول */}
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

        {/* لایه دوم */}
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

      {/* ضخامت چوب فقط برای دسته‌های وکیوم */}
      {showWoodThickness && selectedLayerMode && (
        <RField
          name="modules.material.woodThickness"
          label="ضخامت چوب"
          Component={ComboboxById}
          items={woodThicknesses.map((value) => ({
            id: String(value),
            label: String(value),
          }))}
          isDisabled={
            woodThicknessQuery.isLoading ||
            woodThicknesses.length === 0
          }
          validate={validators.required}
          portal
          size="sm"
        />
      )}

    </div>
  );
};

export default MaterialModule;
