
export type MetalBaseOption = {
    baseType: string;
    unitPrice: number;
    isDefault: boolean;
  };
  
  export type MetalBaseOptionsDto = {
    bases: MetalBaseOption[];
    defaultBaseType: string | null;
    hasAssembly: boolean;
    assemblyUnitPrice: number;
  };
  
  export type MetalBaseOptionsResponse = {
    data: MetalBaseOptionsDto;
    meta: Record<string, unknown>;
  };
  
  export type MetalBaseFormValues = {
    enabled: boolean;
    baseType: string | null;
  };
  