export type SurveyVisitorCreatedBy = {
  id: string;
  fullName: string;
  phone: string;
};

export type SurveyVisitorItem = {
  id: string;
  fullName: string;
  phone: string;
  companyName?: string | null;
  province?: string | null;
  city?: string | null;
  address?: string | null;
  activityField?: string | null;
  referral?: string | null;
  instagram?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  description?: string | null;
  createdBy?: SurveyVisitorCreatedBy | null;
  createdAt: string;
};

export type SurveyVisitorsListResponse = {
  total: number;
  page: number;
  limit: number;
  items: SurveyVisitorItem[];
};

export const displayVisitorValue = (value?: unknown) => {
  if (typeof value !== "string") return "—";
  const trimmed = value.trim();
  return trimmed ? trimmed : "—";
};
