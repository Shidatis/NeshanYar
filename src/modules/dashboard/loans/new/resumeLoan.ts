import type { LoanManagementDetailData } from "@/modules/admin/loans/details/loanManagementDetail.types";
import { LOAN_STEPS } from "@/constants/constants";
import type { LoanDocumentAttachment, NewLoanForm, NewLoanStep } from "./newLoan.types";
import { getNewLoanDefaultValues } from "./newLoan.types";

export const isNewLoanStep = (value: string | null | undefined): value is NewLoanStep =>
  LOAN_STEPS.some((step) => step.id === value);

export const isResumableLoanStatus = (status?: string | null) =>
  status === "draft";

export const buildResumeLoanHref = (loan: {
  id: string;
  customerId?: string | null;
  step?: string | null;
}) => {
  const params = new URLSearchParams();
  params.set("loanId", loan.id);
  if (loan.customerId) params.set("customerId", loan.customerId);
  params.set(
    "step",
    isNewLoanStep(loan.step) ? loan.step : "plan",
  );
  return `/dashboard/loans/new?${params.toString()}`;
};

export const toResumedNewLoanForm = (
  detail: LoanManagementDetailData,
): NewLoanForm => {
  const defaults = getNewLoanDefaultValues(detail.customerId);

  const documents: LoanDocumentAttachment[] | undefined =
    detail.documents?.length
      ? detail.documents.map((doc) => ({
          key: doc.key,
          url: doc.url,
          originalName: doc.originalName,
          mimeType: doc.mimeType,
          size: doc.size,
          documentType: doc.documentType ?? "",
        }))
      : undefined;

  return {
    ...defaults,
    loanId: detail.id,
    customerId: detail.customerId,
    customer: detail.customerId
      ? { id: detail.customerId, label: detail.customerName || "" }
      : null,
    nationalCode: detail.nationalCode || "",
    mobile: detail.mobile || "",
    planId: detail.planId || null,
    requestedAmountToman: detail.requestedAmountToman || "",
    installmentCount:
      detail.installmentCount != null
        ? String(detail.installmentCount)
        : null,
    installmentIntervalMonths: detail.installmentIntervalMonths || "",
    fullName: detail.fullName || detail.customerName || "",
    fatherName: detail.fatherName || "",
    identityNumber: detail.identityNumber || detail.nationalCode || "",
    identityIssueCity: detail.identityIssueCity || "",
    postalCode: detail.postalCode || "",
    job: detail.job || "",
    homeAddress: detail.homeAddress || "",
    workAddress: detail.workAddress || "",
    birthDay: detail.birthDay != null ? String(detail.birthDay) : null,
    birthMonth: detail.birthMonth != null ? String(detail.birthMonth) : null,
    birthYear: detail.birthYear || "",
    documents,
  };
};
