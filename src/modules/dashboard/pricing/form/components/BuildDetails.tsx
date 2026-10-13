
"use client";

import { IconWidget3 } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";
import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import { validators } from "st/constants/validators";

import type { PricingConfigData } from "@/modules/dashboard/pricing/form/PricingForm.types";

import MaterialModule from "../modules/material/MaterialModule";
import { getMaterialCategoryRule } from "../modules/material/MaterialRules";
import EdgeModule from "../modules/edge/EdgeModule";

type Props = {
  currentConfig: PricingConfigData | null;
};

const BuildDetails = ({ currentConfig }: Props) => {
  const category = currentConfig?.selectedCategory;

  if (!category || !currentConfig) return null;

  const layerModes = currentConfig.layerModes;

  const materialRule = getMaterialCategoryRule(category);
  return (
    <FormAccordion
      title="جزئیات ساخت"
      description="مدل اجرا، بک لایت و لایه‌ها"
      icon={<IconWidget3 width={20} height={20} />}
      defaultOpen
    >
      <div className="flex flex-col gap-24x">

        {currentConfig.edge && (
          <EdgeModule
            category={category}
            options={currentConfig.edge}
            punches={currentConfig.edgePunches}
            requiresSecondColor={
              currentConfig.edgeRequiresSecondColor
            }
          />
        )}
        {/* مدل اجرای لبه روی حروف */}
        <RField
          name="layerMode"
          label="تعداد لایه‌ها"
          Component={ComboboxById}
          items={layerModes.map((item) => ({
            id: item.value,
            label: item.label,
          }))}
          isDisabled={Boolean(
            materialRule?.fixedLayerMode
          )}
          validate={validators.required}
          portal
        />

        {/* ماژول متریال */}
        <MaterialModule
          category={category}
          layerModes={layerModes}
          punches={{
            layer1: currentConfig.layer1?.punches ?? [],
            layer2: currentConfig.layer2?.punches ?? [],
          }}
        />

      </div>
    </FormAccordion>
  );
};

export default BuildDetails;
