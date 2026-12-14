import type { PricingOptionItem } from "@/modules/dashboard/pricing/form/pricingOptionItems";

export type MetalBaseOption = {
  baseType: string;
  unitPrice: number;
  isDefault: boolean;
};

export type MetalBaseHeightOption = {
  height: number;
  isDefault: boolean;
};

export type DoughySheetOption = {
  length: number;
  width: number;
};

export type DoughyMarginOption = {
  margin: number;
  isDefault: boolean;
};

export type MetalBaseOptionsDto = {
  bases: {
    baseType: string;
    unitPrice: number;
    isDefault: boolean;
  }[];
  hasDoubleEdgeRing: boolean;

  secondEdgeSizes: {
    edgeSize: number;
    isDefault: boolean;
  }[];

  defaultSecondEdgeSize: number | null;

  doubleEdgeLaborUnitPrice: number;

  defaultBaseType: string | null;

  baseHeights: {
    height: number;
    isDefault: boolean;
  }[];

  defaultBaseHeight: number | null;

  hasAssembly: boolean;
  assemblyUnitPrice: number;

  doughyUnitPrice: number;
  doughyLaborUnitPrice: number;

  doughyBrandNames: PricingOptionItem<string>[];
  doughyMaterialThicknesses: PricingOptionItem<number>[];

  doughyMargins: {
    margin: number;
    isDefault: boolean;
  }[];

  defaultDoughyMargin: number | null;

  metalPlasticBrandNames: PricingOptionItem<string>[];
  metalPlasticEdgeColors: PricingOptionItem<string>[];
  metalPlasticEdgeSizes: PricingOptionItem<number>[];
};


export type MetalBaseOptionsResponse = {
  data: MetalBaseOptionsDto;
  meta: Record<string, unknown>;
};

export type MetalBaseFormValues = {
  enabled: boolean;
  baseType: string | null;
  baseHeight: string | null;
  doughy:{
    enabled: boolean;
    brandName: string | null;
    thickness: string | null;
    margin: string | null;
  },
  doubleEdgeRing: {
    enabled: boolean;
    edgeSize: string | null;
  };
  
  metalPlastic: {
    enabled: boolean;
    brandName: string | null;
    edgeColor: string | null;
    edgeSize: string | null;
  };

};
