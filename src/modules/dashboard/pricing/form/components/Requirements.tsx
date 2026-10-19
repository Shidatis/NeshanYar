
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

type Props = {
  config: PricingConfigData | null;
};

const Requirements = ({ config }: Props) => {
  const smdAllowsFront = config?.smdAllowsFront ?? false;
  const { control } = useFormContext<PricingFormValues>();

  const boardType = useWatch({
    control,
    name: "boardType",
  });

  const layerMode = useWatch({
    control,
    name: "layerMode",
  });

  const category = boardType?.id ?? "";
  const SMD_CATEGORIES = [
    "Chanelium",
    "Swedish",
    "SwedishMax",
    "Plastic",
  ];
  const canUseSmd = SMD_CATEGORIES.includes(category);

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

        {canUseSmd && (
          <SmdModule smdAllowsFront={smdAllowsFront ?? false} />
        )}

        <PvcBackLightFields />
      </div>
    </FormAccordion>
  );
};

export default Requirements;
