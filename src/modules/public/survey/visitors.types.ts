export type SurveyVisitorItem = {
  id: string;
  fullName: string;
  companyName?: string | null;
  province?: string | null;
  city?: string | null;
  address?: string | null;
  phone: string;
  activityField?: string | null;
  instagram?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  description?: string | null;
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
