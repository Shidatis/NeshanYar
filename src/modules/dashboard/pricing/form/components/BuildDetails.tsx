
"use client";

import { useLayoutEffect, useRef } from "react";
import { IconWidget3 } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";
import RField from "st/components/Form/RField";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import Spinner from "st/components/Spinner";
import { validators } from "st/constants/validators";

import type { PricingConfigData } from "@/modules/dashboard/pricing/form/PricingForm.types";

import MaterialModule from "../modules/material/MaterialModule";
import { getMaterialCategoryRule } from "../modules/material/MaterialRules";
import EdgeModule from "../modules/edge/EdgeModule";

type Props = {
  currentConfig: PricingConfigData | null;
};

const BuildDetails = ({ currentConfig }: Props) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const lastHeight = useRef(0);

  // ارتفاع قبلی تا رسیدن تنظیمات دسته جدید حفظ می‌شود تا صفحه کوتاه نشود
  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    if (currentConfig) {
      el.style.minHeight = "";
      lastHeight.current = el.offsetHeight;
    } else if (lastHeight.current) {
      el.style.minHeight = `${lastHeight.current}px`;
    }
  });

  const category = currentConfig?.selectedCategory;

  return (
    <div ref={wrapperRef} className="flex flex-col">
      {!category || !currentConfig ? (
        <div className="rounded-12r border border-border-subtle bg-surface-default flex min-h-40 flex-1 items-center justify-center">
          <Spinner size={32} />
        </div>
      ) : (
        <BuildDetailsContent
          currentConfig={currentConfig}
          category={category}
        />
      )}
    </div>
  );
};

const BuildDetailsContent = ({
  currentConfig,
  category,
}: {
  currentConfig: PricingConfigData;
  category: string;
}) => {
  const layerModes = currentConfig.layerModes;

  const materialRule = getMaterialCategoryRule(category);

  console.log(currentConfig);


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
            // brandNames={currentConfig.edge.brandNames ?? []}
            punches={currentConfig.edgePunches ?? []}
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
          size="sm"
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
