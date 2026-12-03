
export type EdgeOptionsDto = {
  brandNames: string[];
  edgeColors: string[];
  edgeColors2: string[];
  edgeThicknesses: number[];
  edgeSizes: number[];
  implementationModels: string[];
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
  data: {
    brandNames: string[];
    edgeColors: string[];
    edgeColors2: string[];
    edgeThicknesses: number[];
    edgeSizes: number[];
    implementationModels: string[];
  };
  meta: Record<string, unknown>;
};

  