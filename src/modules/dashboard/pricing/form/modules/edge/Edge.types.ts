import type { PricingOptionItem } from "@/modules/dashboard/pricing/form/pricingOptionItems";

export type EdgeOptionsDto = {
  brandNames: PricingOptionItem<string>[];
  edgeColors: PricingOptionItem<string>[];
  edgeColors2: PricingOptionItem<string>[];
  edgeThicknesses: PricingOptionItem<number>[];
  edgeSizes: PricingOptionItem<number>[];
  implementationModels: PricingOptionItem<string>[];
};

export type EdgePunchDto = {
  id: number;
  edgePunchTitle: string;
  edgePunchModel: string;
  isDefault: boolean;
};

export type EdgeConfigFields = {
  edge: EdgeOptionsDto;
  edgePunches: EdgePunchDto[];
  edgeRequiresSecondColor: boolean;
};

export type EdgeFormValues = {
  brandName: string | null;
  edgeColor: string | null;
  secondEdgeColor: string | null;
  edgeThickness: string | null;
  edgeSize: string | null;
  implementationModel: string | null;
  enablePunch: boolean;
  punchId: string | null;
};

export type EdgeOptionsParams = {
  category: string;
  brandName?: string | null;
  edgeColor?: string | null;
  edgeColor2?: string | null;
  edgeThickness?: number | null;
  edgeSize?: number | null;
  implementationModel?: string | null;
};

export type EdgeOptionsResponse = {
  data: EdgeOptionsDto;
  meta: Record<string, unknown>;
};
