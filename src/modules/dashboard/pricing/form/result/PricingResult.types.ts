export type PricingModuleKey =
  | "material"
  | "edge"
  | "smd"
  | "metals"
  | "pvc"
  | "glue"
  | "crystal"
  | "paint"
  | "wood"
  | "vacuumWage"
  | "cutSpecific";

export type PricingResult = {
  id: string;
  categoryDisplayName: string;
  layerModeDisplayName: string;
  nesting: {
    url: string;
    statusCode: number;
    pvcRangeWarning: unknown | null;
    rule: string;
    requestBody: {
      fileAddress: string;
      sheetLength: string;
      sheetWidth: string;
      firstLayerKhash: string;
      firstLayerStroke: string;
      pvcLength: string;
      pvcWidth: string;
      pvcKhash: string;
      pvcStroke: string;
      secondSheetLength: string;
      secondSheetWidth: string;
      secondLayerKhash: string;
      secondLayerStroke: string;
      secondLayerState: string;
      margin: string;
      shapeWidthParam: string;
      strokeData: Record<string, unknown>[];
      pvcAreaCategory: { id: number; min: number; max: number }[];
    };
    areas: {
      plexiNestingArea: number;
      plexiNestingResidual: number;
      secondLayerNestingArea: number;
      secondLayerRealArea: number;
      secondLayerResidual: number;
      pvcNestingArea: number;
      pvcBacklightArea: number;
      pvcRealArea: number;
      pvcResidualArea: number;
      pvcPerimeter: number;
      pvcPartialPerimeter: {
        id: number;
        min: number;
        max: number;
        perimeter: number;
      }[];
      dooghiConsumedArea: number;
      woodConsumedArea: number;
      woodWaste: number;
    };
  };
  feeTraces: {
    title: string;
    source: string;
    value: string;
    note: unknown | null;
  }[];
  frontSmdCount: number | null;
  backSmdCount: number | null;
  modules: Record<PricingModuleKey, number>;
  grandTotal: number;
};

export type PricingResultResponse = {
  data: PricingResult;
  meta: Record<string, unknown>;
};
