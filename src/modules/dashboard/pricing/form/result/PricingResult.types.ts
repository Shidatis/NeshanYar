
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

// ---------- Fee Trace ----------

export type FeeTrace = {
  title: string;
  source: string;
  value: string;
  note: unknown;
};

// ---------- Nesting Request ----------

export type PvcAreaCategory = {
  id: number;
  min: number;
  max: number;
};

export type NestingRequestBody = {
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

  strokeData: unknown[];
  pvcAreaCategory: PvcAreaCategory[];
};

// ---------- Nesting Areas ----------

export type PvcPartialPerimeter = {
  id: number;
  min: number;
  max: number;
  perimeter: number;
};

export type NestingAreas = {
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

  pvcPartialPerimeter: PvcPartialPerimeter[];
};

// ---------- Nesting Result ----------

export type NestingResult = {
  url: string;
  statusCode: number;

  pvcRangeWarning: unknown;

  rule: string;

  requestBody: NestingRequestBody;
  areas: NestingAreas;
};

// ---------- Pricing Result ----------

export type PricingResult = {
  id: string;

  categoryDisplayName: string;
  layerModeDisplayName: string;

  nesting: NestingResult;

  feeTraces: FeeTrace[];

  frontSmdCount: number;
  backSmdCount: number;

  modules: Record<PricingModuleKey, number>;

  grandTotal: number;
};

// ---------- API Response ----------

export type PricingResultResponse = {
  data: PricingResult;
  meta: Record<string, unknown>;
};
