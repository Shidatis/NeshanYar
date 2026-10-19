
"use client";

import { useFormContext, useWatch } from "react-hook-form";

import RField from "st/components/Form/RField";
import Checkbox from "st/components/Form/Checkbox";
import Combobox from "st/components/Form/Combobox/Combobox";
import { BACK_LIGHT_MARGIN_ITEMS } from "@/constants/constants";

import type { PricingFormValues } from "@/modules/dashboard/pricing/form/PricingForm.types";

/** فیلدهای بکلایت PVC — بعد از متعلقات SMD رندر می‌شود */
const PvcBackLightFields = () => {
  const { control } = useFormContext<PricingFormValues>();

  const pvcHasBackLight = useWatch({
    // control,
    name: "modules.pvc.pvcHasBackLight",
  });

  return (
    <div className="flex flex-col gap-16x">
      <RField
        name="modules.pvc.pvcHasBackLight"
        label="PVC بکلایت دارد"
        Component={Checkbox}
      />
      {pvcHasBackLight && (
        <RField
          name="modules.pvc.backLightMargin"
          label="حاشیه بکلایت"
          Component={Combobox}
          items={BACK_LIGHT_MARGIN_ITEMS}
          placeholder="انتخاب حاشیه"
        />
      )}
    </div>
  );
};

export default PvcBackLightFields;
