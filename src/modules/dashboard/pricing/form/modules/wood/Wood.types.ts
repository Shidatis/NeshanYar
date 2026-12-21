import type { PricingOptionItem } from "@/modules/dashboard/pricing/form/pricingOptionItems";

export type WoodFormValues = {
  enabled: boolean;
  brandName: string | null;
  thickness: string | null;
};

export type WoodOptionsDto = {
  unitPrice: number;
  brandNames: PricingOptionItem<string>[];
  materialThicknesses: PricingOptionItem<number>[];
};

export type WoodOptionsResponse = {
  data: WoodOptionsDto;
  meta: Record<string, unknown>;
};
