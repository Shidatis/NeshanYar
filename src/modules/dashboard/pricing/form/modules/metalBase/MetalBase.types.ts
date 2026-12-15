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

  /** ممکن است `string[]` یا `{ value, isDefault }[]` باشد */
  doughyBrandNames: Array<string | { value: string; isDefault?: boolean }>;
  doughyMaterialThicknesses: Array<
    number | { value: number; isDefault?: boolean }
  >;

  doughyMargins: {
    margin: number;
    isDefault: boolean;
  }[];

  defaultDoughyMargin: number | null;

  metalPlasticBrandNames: Array<
    string | { value: string; isDefault?: boolean }
  >;
  metalPlasticEdgeColors: Array<
    string | { value: string; isDefault?: boolean }
  >;
  metalPlasticEdgeSizes: Array<
    number | { value: number; isDefault?: boolean }
  >;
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
