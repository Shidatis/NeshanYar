"use client";

import { useEffect, useRef } from "react";
import { IconBox } from "icons";
import { useFormContext, useWatch } from "react-hook-form";

import FormAccordion from "st/components/Accordion/FormAccordion";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";
import type { PricingConfigData } from "@/modules/dashboard/pricing/form/PricingForm.types";
import PvcModule from "@/modules/dashboard/pricing/form/modules/pvc/PvcModule";
import PvcBackLightFields from "@/modules/dashboard/pricing/form/modules/pvc/PvcBackLightFields";
import SmdModule from "@/modules/dashboard/pricing/form/modules/smd/SmdModules";
import CrystalModule from "@/modules/dashboard/pricing/form/modules/crystal/CrystalModule";
import PaintModule from "@/modules/dashboard/pricing/form/modules/paint/PaintModule";
import MetalBaseModule from "@/modules/dashboard/pricing/form/modules/metalBase/MetalBaseModule";
import PowerModule from "@/modules/dashboard/pricing/form/modules/power/PowerModule";
import Checkbox from "st/components/Form/Checkbox";
import RField from "st/components/Form/RField";

type Props = {
  config: PricingConfigData | null;
};

const Requirements = ({ config }: Props) => {
  const smdAllowsFront = config?.smdAllowsFront ?? false;
  const { control, setValue } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });
  const category = boardType?.id ?? "";

  const isCut = category === "Cut";

  const needPVC = useWatch({
    control,
    name: "modules.pvc.needPVC",
  });

  const doughyEnabled = useWatch({
    control,
    name: "modules.metalBase.doughy.enabled",
  });

  const previousNeedPVC = useRef(needPVC);
  const previousDoughyEnabled = useRef(doughyEnabled);

  // فعال‌شدن PVC اصلی، دوغی را غیرفعال می‌کند.
  useEffect(() => {
    if (category === "SimpleIron" || category === "SimpleSteel") {
      if (needPVC === true && previousNeedPVC.current !== true) {
        setValue("modules.metalBase.doughy.enabled", false, {
          shouldDirty: true,
        });
      }
    }

    previousNeedPVC.current = needPVC;
  }, [needPVC, setValue, category]);

  // فعال‌شدن دوغی، PVC اصلی را غیرفعال می‌کند.
  useEffect(() => {
    if (category === "SimpleIron" || category === "SimpleSteel") {
      if (doughyEnabled === true && previousDoughyEnabled.current !== true) {
        setValue("modules.pvc.needPVC", false, {
          shouldDirty: true,
        });
      }
    }
    previousDoughyEnabled.current = doughyEnabled;
  }, [doughyEnabled, setValue, category]);

  const layerMode = useWatch({
    control,
    name: "layerMode",
  });

  return (
    <FormAccordion
      title="نیازمندی‌ها"
      description="موارد مورد نیاز برای ساخت تابلو"
      icon={<IconBox width={18} height={18} />}
      // ماژول رنگ هنگام تغییر جنس در فرم می‌ماند تا مقادیر قبلی را پاک کند.
      defaultOpen
    >
      <div className="gap-16x flex flex-col">
        {!isCut && (
          <>
            <PvcModule category={category} layerMode={layerMode} />
            <SmdModule
              smdAllowsFront={smdAllowsFront ?? false}
              category={category}
            />

            <PvcBackLightFields category={category} layerMode={layerMode} />

            {category !== "SimpleIron" && category !== "SimpleSteel" && (
              <CrystalModule />
            )}
            {!isCut &&
              (category.includes("Iron") || category.includes("Steel")) && (
                <RField
                  name="punchInsteadOfScrew"
                  label="جای پیچ پانچ شود؟"
                  Component={Checkbox}
                />
              )}
          </>
        )}

        <PaintModule />

        {!isCut && (
          <>
            <MetalBaseModule />
            <PowerModule />
          </>
        )}
      </div>
      {isCut && (
        <RField
          name="enableCutGlue"
          label="چسب شود؟"
          Component={Checkbox}
          size="sm"
          className="py-16x"
        />
      )}
    </FormAccordion>
  );
};

export default Requirements;
