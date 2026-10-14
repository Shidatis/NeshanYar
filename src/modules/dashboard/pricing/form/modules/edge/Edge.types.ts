
export type EdgeOptionsDto = {
    brandNames: string[];
    edgeColors: string[];
    edgeColors2: string[];
    edgeThicknesses: number[];
    edgeSizes: number[];
    implementationModels: unknown[];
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
    enablePunch: boolean;
    punchId: string | null;
  };
  