export type CrystalFormValues = {
  enabled: boolean;
  color: string | null;
  position: "Internal" | "External";
};

export type CrystalOptionsDto = {
  models: string[];
  colors: string[];
  defaultColor: string | null;
  positions: { value: string; label: string }[];
};

export type CrystalOptionsResponse = {
  data: CrystalOptionsDto;
  meta: Record<string, unknown>;
};

export type CrystalPayload = {
  color: string;
  position: "Internal" | "External";
};
