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
