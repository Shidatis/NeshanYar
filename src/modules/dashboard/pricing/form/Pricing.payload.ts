import type { PricingFormValues } from
  "@/modules/dashboard/pricing/PricingForm.types";

import { buildMaterialPayload } from
  "./modules/material/Material.payload";

export const buildPricingPayload = (
  values: PricingFormValues
) => {
  const material = buildMaterialPayload(values);

  return {
    fileAddress: values.fileAddress,
    title: values.title,
    description: values.description,
    ...material,
    edge: {
    property: {
      brandName: "A",
      edgeColor: "سفید",
      edgeThickness: 2.8,
      edgeSize: 1,
    //   implementationModel: "هندی"
    },
    edgeColor2: "آبی",
    enablePunch: false,
    punchId: 1,
  }};
};