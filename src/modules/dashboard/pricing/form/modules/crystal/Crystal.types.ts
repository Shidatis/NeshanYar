
export type CrystalFormValues = {
    enabled: boolean;
    model: string | null;
    color: string | null;
};

export type CrystalOptionsDto = {
    models: string[];
    colors: string[];

    defaultModel: string | null;
    defaultColor: string | null;
};

export type CrystalOptionsResponse = {
    data: CrystalOptionsDto;
    meta: Record<string, unknown>;
};

export type CrystalPayload = {
    model: string;
    color: string;
};
  