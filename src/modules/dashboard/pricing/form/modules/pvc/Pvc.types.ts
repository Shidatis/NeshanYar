import type { PricingOptionItem } from "@/modules/dashboard/pricing/form/pricingOptionItems";

export type PvcFormValues = {
  needPVC: boolean;
  brandName: string | null;
  thickness: string | null;
  backlight: {
    enabled: boolean;
    brandName: string | null;
    thickness: string | null;
    margin: string | null;
  } | null;
};

export type PvcOptions = {
  brandNames: PricingOptionItem<string>[];
  materialThicknesses: PricingOptionItem<number>[];
};
