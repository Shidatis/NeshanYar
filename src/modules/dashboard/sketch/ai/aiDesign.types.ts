export type AiDesignCreator = {
  id: string;
  fullName: string;
};

export type AiDesign = {
  id: string;
  svg: string;
  widthMm: number;
  heightMm: number;
  businessName: string;
  businessDescription: string;
  primaryColor: string | null;
  generateLogo: boolean;
  logoDescription: string | null;
  createdAt: string;
  createdBy: AiDesignCreator;
};

export type AiDesignQuota = {
  used: number;
  limit: number;
  remaining: number;
};

export type AiDesignQuotaResponse = AiDesignQuota | { data?: AiDesignQuota };

export function readAiDesignQuota(
  response: AiDesignQuotaResponse | undefined,
): AiDesignQuota | null {
  if (!response) return null;
  const quota =
    "used" in response && "limit" in response ? response : response.data;
  if (typeof quota?.used !== "number" || typeof quota?.limit !== "number") {
    return null;
  }
  return {
    used: quota.used,
    limit: quota.limit,
    remaining: typeof quota.remaining === "number" ? quota.remaining : 0,
  };
}
