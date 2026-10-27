
export type WoodFormValues = {
    enabled: boolean;
    brandName: string | null;
    thickness: string | null;
  };
  
  export type WoodOptionsDto = {
    unitPrice: number;
    brandNames: string[];
    materialThicknesses: number[];
  };
  
  export type WoodOptionsResponse = {
    data: WoodOptionsDto;
    meta: Record<string, unknown>;
  };
  