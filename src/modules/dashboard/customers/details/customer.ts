export type CustomerLookup = {
  id: number;
  label: string;
};

export type CustomerFinance = {
  totalFacilitiesToman: number;
  principalDebtToman: number;
  activeProjectCount: number;
  salesOpportunityCount: number;
};

export type CustomerDetail = {
  id: string;
  fullName: string;
  type: "individual" | "legal";
  primaryPhone: string;
  secondaryPhone?: string | null;
  birthDate?: string | null;
  province?: CustomerLookup | null;
  city?: CustomerLookup | null;
  address?: string | null;
  jobCategory?: CustomerLookup | null;
  referralSource?: CustomerLookup | null;
  socialLink?: string | null;
  description?: string | null;
  createdAt: string;
  accountManagerName?: string | null;
  accountManagerRole?: string | null;
  lastInteractionAt?: string | null;
  lastInteractionNote?: string | null;
  finance: CustomerFinance;
};

export type CustomerDetailResponse =
  | CustomerDetail
  | {
      data: CustomerDetail;
    };

export const isCustomerDetail = (
  value: CustomerDetailResponse,
): value is CustomerDetail => "fullName" in value;
