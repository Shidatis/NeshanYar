import type { PricingOptionItem } from "@/modules/dashboard/pricing/form/pricingOptionItems";

export type PaintFormValues = {
  enabled: boolean;
  color: string | null;
};

export type PaintOptionsDto = {
  colors: PricingOptionItem<string>[];
  defaultColor: string | null;
};

export type PaintPayload = {
  color: string;
};

export type PaintOptionsResponse = {
  data: PaintOptionsDto;
  meta: Record<string, unknown>;
};
