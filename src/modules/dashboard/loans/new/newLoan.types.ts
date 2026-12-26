import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import type { UploadedFileAttachment } from "st/components/Form/FileUpload/FileUploadProvider";
import type { LOAN_STEPS } from "@/constants/constants";

export type NewLoanStep = (typeof LOAN_STEPS)[number]["id"];

export type LoanPlan = {
  id: string;
  externalId: string;
  name: string;
  type: "leasing";
  minAmountToman: number;
  maxAmountToman: number;
  installments: number[];
  minInterval: number;
  maxInterval: number;
  conditions: string;
  documents: string[];
};

export type LoanPlansResponse = {
  data: LoanPlan[];
  meta: Record<string, unknown>;
};

export type LoanQuotePayload = {
  planId: string;
  amountToman: number;
  installmentCount: number;
  installmentIntervalMonths: number;
};

export type LoanQuote = {
  loanAmountToman?: number | null;
  numberOfInstallments?: number | null;
  prepaymentToman: number;
  installmentAmountToman: number;
  totalPaymentToman: number;
  walletCharge?: number | null;
};

export type LoanQuoteResponse = LoanQuote | { data: LoanQuote };

export const unwrapLoanQuote = (response: LoanQuoteResponse): LoanQuote => {
  if (
    response &&
    typeof response === "object" &&
    "data" in response &&
    response.data &&
    typeof response.data === "object"
  ) {
    return response.data;
  }
  return response as LoanQuote;
};

export type LoanDocumentAttachment = UploadedFileAttachment & {
  documentType: string;
};

export type NewLoanForm = {
  loanId: string | null;
  customer: ComboOption | null;
  customerId: string;
  nationalCode: string;
  mobile: string;
  planId: string | null;
  requestedAmountToman: number | "";
  installmentCount: string | null;
  installmentIntervalMonths: number | "";
  fullName: string;
  fatherName: string;
  identityNumber: string;
  identityIssueCity: string;
  postalCode: string;
  job: string;
  homeAddress: string;
  workAddress: string;
  birthDay: string | null;
  birthMonth: string | null;
  birthYear: number | "";
  documents: LoanDocumentAttachment[] | undefined;
};

export const NEW_LOAN_STEP_FIELDS = {
  authentication: ["customer", "nationalCode", "mobile"],
  plan: [
    "planId",
    "requestedAmountToman",
    "installmentCount",
    "installmentIntervalMonths",
  ],
  "personal-information": [
    "fullName",
    "fatherName",
    "identityNumber",
    "identityIssueCity",
    "postalCode",
    "job",
    "workAddress",
    "homeAddress",
    "birthDay",
    "birthMonth",
    "birthYear",
  ],
  documents: ["documents"],
} as const satisfies Record<
  Exclude<NewLoanStep, "credit-verification">,
  readonly (keyof NewLoanForm)[]
>;

export const getNewLoanDefaultValues = (
  customerId?: string | null,
): NewLoanForm => ({
  loanId: null,
  customer: customerId ? { id: customerId, label: "" } : null,
  customerId: customerId ?? "",
  nationalCode: "",
  mobile: "",
  planId: null,
  requestedAmountToman: "",
  installmentCount: null,
  installmentIntervalMonths: "",
  fullName: "",
  fatherName: "",
  identityNumber: "",
  identityIssueCity: "",
  postalCode: "",
  job: "",
  homeAddress: "",
  workAddress: "",
  birthDay: null,
  birthMonth: null,
  birthYear: "",
  documents: undefined,
});

/** مرحله ۱ — ایجاد وام با اطلاعات احراز هویت */
export type CreateLoanPayload = {
  customerId: string;
  nationalCode: string;
  mobile: string;
};

export const toCreateLoanPayload = (
  values: Pick<NewLoanForm, "customerId" | "customer" | "nationalCode" | "mobile">,
): CreateLoanPayload => ({
  customerId: values.customerId || String(values.customer?.id ?? ""),
  nationalCode: values.nationalCode,
  mobile: values.mobile,
});

/** مرحله ۲ — انتخاب طرح */
export type UpdateLoanPlanPayload = {
  planId: string;
  requestedAmountToman: number;
  installmentCount: number;
  installmentIntervalMonths: number;
};

export const toUpdateLoanPlanPayload = (
  values: Pick<
    NewLoanForm,
    | "planId"
    | "requestedAmountToman"
    | "installmentCount"
    | "installmentIntervalMonths"
  >,
): UpdateLoanPlanPayload => ({
  planId: String(values.planId ?? ""),
  requestedAmountToman: Number(values.requestedAmountToman) || 0,
  installmentCount: Number(values.installmentCount) || 0,
  installmentIntervalMonths: Number(values.installmentIntervalMonths) || 0,
});

/** مرحله ۳ — اطلاعات فردی */
export type UpdateLoanPersonalPayload = {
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
};

export const toUpdateLoanPersonalPayload = (
  values: Pick<
    NewLoanForm,
    | "fullName"
    | "fatherName"
    | "identityNumber"
    | "identityIssueCity"
    | "postalCode"
    | "job"
    | "homeAddress"
    | "workAddress"
    | "birthYear"
    | "birthMonth"
    | "birthDay"
  >,
): UpdateLoanPersonalPayload => ({
  fullName: values.fullName,
  fatherName: values.fatherName,
  identityNumber: values.identityNumber,
  identityIssueCity: values.identityIssueCity,
  postalCode: values.postalCode,
  job: values.job,
  homeAddress: values.homeAddress,
  workAddress: values.workAddress,
  birthYear: Number(values.birthYear) || 0,
  birthMonth: Number(values.birthMonth) || 0,
  birthDay: Number(values.birthDay) || 0,
});

export type LoanDocumentsPayload = {
  documents: Array<{
    key: string;
    url: string;
    originalName: string;
    mimeType: string;
    size: number;
    documentType: string;
  }>;
};

export type CreateLoanResponse =
  | { id: string }
  | { data: { id: string } };

export const unwrapCreatedLoanId = (response: CreateLoanResponse): string => {
  if ("data" in response && response.data?.id) return response.data.id;
  if ("id" in response && response.id) return response.id;
  return "";
};

export const toLoanDocumentsPayload = (
  documents: LoanDocumentAttachment[] | undefined,
): LoanDocumentsPayload => ({
  documents: (documents ?? []).map((file) => ({
    key: file.key,
    url: file.url,
    originalName: file.originalName,
    mimeType: file.mimeType,
    size: file.size,
    documentType: file.documentType,
  })),
});
