"use client";

import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import { validators } from "st/constants/validators";

import type {
  LayerMode,
  LayerModeOption,
  PricingFormValues,
  PunchOption,
} from "@/modules/dashboard/pricing/form/PricingForm.types";
import MaterialLayerFields from "./MaterialLayerFields";
import {
  nextMaterialDefault,
  toMaterialComboItems,
} from "./materialOptionItems";
import { getMaterialCategoryRule } from "./MaterialRules";
import { useMaterialOptions } from "./useMaterialOptions";

import WoodModule from "@/modules/dashboard/pricing/form/modules/wood/WoodModule";

type Props = {
  category: string;
  layerModes: LayerModeOption[];
  punches: {
    layer1: PunchOption[];
    layer2: PunchOption[];
  };
  defaultMaterialNames?: {
    layer1?: string | null;
    layer2?: string | null;
  };
};

// -----------------------------------------
// نوع برش مشترک برای هر دو لایه
// -----------------------------------------

const CutMaterialTypeField = ({
  layerMode,
  defaultMaterialName,
}: {
  layerMode: LayerMode;
  defaultMaterialName?: string | null;
}) => {
  const { getValues, setValue } = useFormContext<PricingFormValues>();
  const { data } = useMaterialOptions({
    category: "Cut",
    layer: "layer1",
    layerMode,
  });

  const materialNames = data?.data?.materialNames ?? [];

  useEffect(() => {
    if (!materialNames.length) return;

    const path = "modules.material.layer1.material.materialName" as const;
    const next = nextMaterialDefault(
      getValues(path),
      materialNames,
      defaultMaterialName,
    );
    if (!next) return;

    setValue(path, next, {
      shouldValidate: false,
      shouldDirty: false,
    });
  }, [defaultMaterialName, materialNames, getValues, setValue]);

  return (
    <RField
      name="modules.material.layer1.material.materialName"
      label="نوع برش"
      Component={ComboboxById}
      items={toMaterialComboItems(materialNames)}
      validate={validators.required}
      portal
      size="sm"
    />
  );
};

// -----------------------------------------
// Material Module
// -----------------------------------------

const MaterialModule = ({
  category,
  layerModes,
  punches,
  defaultMaterialNames,
}: Props) => {
  const { control, getValues, setValue } = useFormContext<PricingFormValues>();

  const layerMode = useWatch({
    control,
    name: "layerMode",
  });

  const rule = getMaterialCategoryRule(category);

  const fixedLayerMode = rule?.fixedLayerMode;

  const isCut = category === "Cut";

  const canUseWood = ["VacuumIronRing", "VacuumSteelRing"].includes(category);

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

  const isValidLayerMode = layerModes.some((item) => item.value === layerMode);

  const selectedLayerMode =
    fixedLayerMode ?? (isValidLayerMode ? layerMode : null);

  // -----------------------------------------
  // جنس مشترک برش
  // -----------------------------------------

  const cutMaterialName = useWatch({
    control,
    name: "modules.material.layer1.material.materialName",
  });

  // -----------------------------------------
  // هماهنگ‌سازی جنس لایه دوم در Cut
  // -----------------------------------------

  useEffect(() => {
    if (!isCut || selectedLayerMode !== "Double") {
      return;
    }

    const path = "modules.material.layer2.material" as const;

    const secondMaterial = getValues(path);

    const sharedName = cutMaterialName ?? null;

    if (secondMaterial.materialName === sharedName) {
      return;
    }

    setValue(
      path,
      {
        ...secondMaterial,

        materialName: sharedName,

        // مشخصات مستقل لایه دوم
        // فقط هنگام تغییر جنس پاک می‌شوند
        brandName: null,
        materialColor: null,
        materialThickness: null,
      },
      {
        shouldDirty: true,
        shouldValidate: false,
      },
    );
  }, [isCut, selectedLayerMode, cutMaterialName, getValues, setValue]);

  // -----------------------------------------
  // Render
  // -----------------------------------------

  return (
    <div className="gap-24x flex flex-col">
      {/* انتخاب مشترک نوع برش */}
      {isCut && selectedLayerMode && (
        <CutMaterialTypeField
          layerMode={selectedLayerMode}
          defaultMaterialName={defaultMaterialNames?.layer1}
        />
      )}

      <div className="gap-24x grid grid-cols-1">
        {/* لایه اول */}
        {selectedLayerMode && (
          <MaterialLayerFields
            category={category}
            layer="layer1"
            layerMode={selectedLayerMode}
            fixedMaterialName={rule?.fixedMaterialNames.layer1}
            defaultMaterialName={defaultMaterialNames?.layer1}
            punches={punches.layer1}
            hideMaterialName={isCut}
          />
        )}

        {/* لایه دوم */}
        {selectedLayerMode === "Double" && (
          <MaterialLayerFields
            category={category}
            layer="layer2"
            layerMode={selectedLayerMode}
            fixedMaterialName={rule?.fixedMaterialNames.layer2}
            defaultMaterialName={defaultMaterialNames?.layer2}
            punches={punches.layer2}
            hideMaterialName={isCut}
          />
        )}
      </div>

      {/* چوب فقط برای دسته‌های وکیوم رینگ */}
      {canUseWood && selectedLayerMode && <WoodModule />}
    </div>
  );
};

export default MaterialModule;
