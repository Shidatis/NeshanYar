
"use client";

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
import Checkbox from "st/components/Form/Checkbox";
import { useState } from "react";
import ComboboxData from "st/components/Form/ComboboxData";
import { GetApi } from "st/constants/api";
import PaintModule from "../modules/paint/PaintModule";
import MetalBaseModule from "../modules/metalBase/MetalBaseModule";

type Props = {
  config: PricingConfigData | null;
};

const Requirements = ({ config }: Props) => {
  const smdAllowsFront = config?.smdAllowsFront ?? false;
  const { control } = useFormContext<PricingFormValues>();
  const [canColor,setCanColor] = useState(false);
  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const layerMode = useWatch({
    control,
    name: "layerMode",
  });

  const category = boardType?.id ?? "";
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
