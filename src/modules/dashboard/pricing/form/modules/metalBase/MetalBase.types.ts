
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
  bases: MetalBaseOption[];
  defaultBaseType: string | null;

  baseHeights: MetalBaseHeightOption[];
  defaultBaseHeight: number | null;

  hasAssembly: boolean;
  assemblyUnitPrice: number;

  doughyUnitPrice: number;
  doughyLaborUnitPrice: number;

  doughySheets: DoughySheetOption[];

  doughyMargins: DoughyMarginOption[];
  defaultDoughyMargin: number | null;
};

export type MetalBaseOptionsResponse = {
  data: MetalBaseOptionsDto;
  meta: Record<string, unknown>;
};

export type MetalBaseFormValues = {
  enabled: boolean;
  baseType: string | null;
  baseHeight: string | null;
};
