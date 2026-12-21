export type SmdLightValues = {
  enabled: boolean;
  brandName: string | null;
  brandName2: string | null;
  qualityName: string | null;
  firstColor: string | null;
  secondColor: string | null;
};

export type SmdFormValues = {
  front: SmdLightValues;
  back: SmdLightValues;
};

export type SmdOptionsDto = {
  brandNames: string[];
  qualityNames: string[];
  colors: string[];
  requiresColor: boolean;
  defaultBrandName: string | null;
  defaultQualityName: string | null;
  defaultColor: string | null;
};

export type SmdOptionsResponse = {
  data: SmdOptionsDto;
  meta: Record<string, unknown>;
};
