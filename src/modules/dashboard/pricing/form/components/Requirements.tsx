
"use client";

import { useEffect,useRef } from "react";
import { IconBox } from "icons";
import { useFormContext, useWatch } from "react-hook-form";

import FormAccordion from "st/components/Accordion/FormAccordion";

import type {
  PricingFormValues,
} from "@/modules/dashboard/pricing/form/PricingForm.types";
import type { PricingConfigData } from "@/modules/dashboard/pricing/form/PricingForm.types";
import PvcModule from "../modules/pvc/PvcModule";
import PvcBackLightFields from "../modules/pvc/PvcBackLightFields";
import SmdModule from "../modules/smd/SmdModules";
import CrystalModule from "../modules/crystal/CrystalModule";
import PaintModule from "../modules/paint/PaintModule";
import MetalBaseModule from "../modules/metalBase/MetalBaseModule";

type Props = {
  config: PricingConfigData | null;
};

const Requirements = ({ config }: Props) => {
  const smdAllowsFront = config?.smdAllowsFront ?? false;
  const { control,setValue } = useFormContext<PricingFormValues>();
  
  const boardType = useWatch({
    control,
    name: "boardType",
  });
  const category = boardType?.id ?? "";
  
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
    if(category === "SimpleIron" || category === "SimpleSteel") {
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
      if(category === "SimpleIron" || category === "SimpleSteel") {
        if (
          doughyEnabled === true &&
          previousDoughyEnabled.current !== true
        ) {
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

  const cantShowRequirements = category === "Cut" ;

  if (cantShowRequirements) return null;

  return (
    <FormAccordion
      title="نیازمندی‌ها"
      description="موارد مورد نیاز برای ساخت تابلو"
      icon={<IconBox width={18} height={18} />}
      defaultOpen
    >
      <div className="flex flex-col gap-16x">
        <PvcModule
          category={category}
          layerMode={layerMode}
        />

        <SmdModule
          smdAllowsFront={smdAllowsFront ?? false}
          category={category}
        />

        <PvcBackLightFields
          category={category}
          layerMode={layerMode}
        />

        {category !== "SimpleIron" &&
          category !== "SimpleSteel" && <CrystalModule />}
        <PaintModule />
        <MetalBaseModule />
      </div>
    </FormAccordion>
  );
};

export default Requirements;
