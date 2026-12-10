import type { LoanStatus } from "@/modules/dashboard/loans/loanStatus";

export type LoanManagementDetailDocument = {
  id: string;
  documentType: string | null;
  key: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number;
};

export type LoanManagementDetailData = {
  id: string;
  customerId: string;
  customerName: string;
  planId: string;
  planTitle: string;
  requestedAmountToman: number;
  status: LoanStatus;
  statusLabel: string;
  createdAt: string;
  nationalCode: string;
  mobile: string;
  shahkarMatched: boolean;
  installmentCount: number;
  installmentIntervalMonths: number;
  installmentAmountToman: number | null;
  finalPaymentToman: number | null;
  workspaceName: string;
  fullName: string;
  fatherName: string;
  identityNumber: string;
  identityIssueCity: string;
  postalCode: string;
  job: string;
  homeAddress: string;
  workAddress: string;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  conversationNote: string | null;
  chatUrl: string | null;
  documents: LoanManagementDetailDocument[];
  updatedAt: string;
};

export type LoanManagementDetailResponse = {
  data: LoanManagementDetailData;
  meta: Record<string, unknown>;
};
