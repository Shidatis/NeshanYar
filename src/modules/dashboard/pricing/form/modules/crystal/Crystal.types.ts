
export type CrystalFormValues = {
    enabled: boolean;
    color: string | null;
};

export type CrystalOptionsDto = {
    models: string[];    colors: string[];

    defaultColor: string | null;
};

export type CrystalOptionsResponse = {
    data: CrystalOptionsDto;
    meta: Record<string, unknown>;
};

export type CrystalPayload = {
    color: string;
};
  