
export type PaintFormValues = {
    enabled: boolean;
    color: string | null;
  };
  
  export type PaintOptionsDto = {
    colors: string[];
    defaultColor: string | null;
    unitPrice: number;
    requiresIronLayer: boolean;
  };
  
  export type PaintOptionsResponse = {
    data: PaintOptionsDto;
    meta: Record<string, unknown>;
  };
  
  export type PaintPayload = {
    color: string;
  };
  