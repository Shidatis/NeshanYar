export type PowerFormValues = {
  enabled: boolean;
  qualityFactor: string | null;
};

export type PowerOptionsDto = {
  qualityFactors: string[];
  defaultQualityFactor: string | null;
};

export type PowerOptionsResponse = {
  data: PowerOptionsDto;
  meta: Record<string, unknown>;
};

export type PowerPayload = {
  proportionalToSmd: boolean;
  qualityFactor: string;
};
