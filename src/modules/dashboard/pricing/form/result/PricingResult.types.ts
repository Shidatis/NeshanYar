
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

export type FeeTrace = {
  title: string;
  source: string;
  value: string;
  note: string | null;
};

export type PricingResult = {
  categoryDisplayName: string;
  layerModeDisplayName: string;

  nesting: {
    url: string;
    statusCode: number;
    pvcRangeWarning: string | null;
    rule: string;
    requestBody: Record<string, unknown>;
    areas: Record<string, unknown>;
  };

  feeTraces: FeeTrace[];

  modules: Record<PricingModuleKey, number>;

  grandTotal: number;
};

export type PricingResultResponse = {
    data: PricingResult;
    meta: Record<string, unknown>;
  };