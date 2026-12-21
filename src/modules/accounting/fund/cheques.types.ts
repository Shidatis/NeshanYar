import type { IBadgeColor } from "st/components/Badge";

export type ChequeType = "received" | "issued";
export type ChequeStatus =
  | "pending"
  | "settled"
  | "bounced"
  | "cancelled"
  | "endorsed";

export type AccountingCheque = {
  id: string;
  type: ChequeType;
  number?: string | null;
  bankName?: string | null;
  sayadId?: string | null;
  partyId?: string | null;
  partyName?: string | null;
  chequeBookId?: string | null;
  chequeBookTitle?: string | null;
  amount?: number | null;
  dueDate?: string | null;
  status: ChequeStatus;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type CreateChequeBody = {
  type: ChequeType;
  number: string;
  bankName: string;
  sayadId?: string;
  amount: number;
  dueDate: string;
  partyId: string;
  chequeBookId?: string;
};

export type SettleChequeBody = {
  date: string;
  treasuryAccountId: string;
};

export type BounceChequeBody = {
  date: string;
  reason?: string;
  bounceFee?: number;
  bounceFeeBankAccountId?: string;
};

export type ReverseBounceChequeBody = {
  date: string;
  reason?: string;
};

export type RepresentChequeBody = {
  date: string;
  reason?: string;
};

export type ReverseEndorsementChequeBody = {
  date: string;
  reason?: string;
};

export type ReverseSettleChequeBody = {
  date: string;
  reason?: string;
};

export type RefundChequeBody = {
  date: string;
  reason?: string;
};

export type ReverseRefundChequeBody = {
  date: string;
  reason?: string;
};

export type CancelChequeBody = {
  date: string;
  reason?: string;
};

/** Issued cheque: the backend settles from the cheque book account. */
export type PassChequeBody = {
  date: string;
};

export type EndorseChequeBody = {
  recipientPartyId: string;
  date: string;
  reason?: string;
};

/** Item from GET /accounting/cheques/{id}/endorsements */
export type ChequeEndorsement = {
  id: string;
  recipientPartyId?: string | null;
  recipientPartyName?: string | null;
  date?: string | null;
  reason?: string | null;
  invoiceId?: string | null;
  invoiceNumber?: string | null;
  allocatedAmount?: string | number | null;
  isReversed?: boolean | null;
  reverseDate?: string | null;
  reverseReason?: string | null;
  createdAt?: string | null;
};

/** Item from GET /accounting/cheques/{id}/history */
export type ChequeHistoryEntry = {
  id: string;
  date?: string | null;
  fromStatus?: ChequeStatus | null;
  toStatus?: ChequeStatus | null;
  reason?: string | null;
  createdByUserId?: string | null;
  createdByName?: string | null;
  createdAt?: string | null;
};

/** Response of POST /accounting/cheques/inquiry when bounced cheques exist. */
export type AccountingChequeInquiryItem = {
  accountNumber?: string | null;
  amount?: string | null;
  bouncedAmount?: string | null;
  bankCode?: string | null;
  branchCode?: string | null;
  branchDescription?: string | null;
  dishonoringBranchName?: string | null;
  dishonorReason?: string | null;
  branchCodeBounced?: string | null;
  chequeDate?: string | null;
  backDate?: string | null;
  chequeID?: string | null;
  chequeNumber?: string | null;
};

export type AccountingChequeInquiry = {
  id: string;
  nationalCode?: string | null;
  personName?: string | null;
  legalId?: string | null;
  count?: number | null;
  sumAmount?: string | null;
  sumBouncedAmount?: string | null;
  createdByUserId?: string | null;
  chequeList?: AccountingChequeInquiryItem[] | null;
  createdAt?: string | null;
  inquiryType?: string;
};

export type AccountingChequeInquiryResponse =
  AccountingChequeInquiry | { data: AccountingChequeInquiry };

export const unwrapChequeInquiry = (
  response?: AccountingChequeInquiryResponse | null,
): AccountingChequeInquiry | null => {
  if (!response) return null;
  if ("chequeList" in response || "nationalCode" in response) {
    return response as AccountingChequeInquiry;
  }
  if ("data" in response) return response.data ?? null;
  return null;
};

export type CreateChequeBookBody = {
  treasuryAccountId: string;
  title: string;
  firstLeafNumber: string;
  lastLeafNumber: string;
};

export type UpdateChequeSettingsBody = {
  defaultIssuedBounceFee: number;
};

export type AccountingChequeBook = {
  id: string;
  title?: string | null;
  treasuryAccountId?: string | null;
  treasuryAccountName?: string | null;
  accountName?: string | null;
  firstLeafNumber?: string | null;
  lastLeafNumber?: string | null;
  total?: number | null;
  used?: number | null;
  remaining?: number | null;
};

/** Item from GET /accounting/cheques/books/{id}/leaves → data.leaves */
export type ChequeBookLeaf = {
  number: string;
  used: boolean;
  chequeId?: string | null;
  status?: ChequeStatus | string | null;
  sayadId?: string | null;
  amount?: string | number | null;
};

export const CHEQUE_TYPE_META: Record<
  ChequeType,
  { label: string; color: IBadgeColor }
> = {
  received: { label: "دریافتی", color: "primary" },
  issued: { label: "پرداختی", color: "accent" },
};

/** Labels for create/edit form (DTO enum received / issued). */
export const CHEQUE_TYPE_FORM_OPTIONS = [
  { id: "received" as const, label: "دریافتی" },
  { id: "issued" as const, label: "پرداختی" },
];

export const CHEQUE_TYPE_OPTIONS = (
  Object.keys(CHEQUE_TYPE_META) as ChequeType[]
).map((id) => ({
  id,
  label: CHEQUE_TYPE_META[id].label,
}));

export const CHEQUE_STATUS_META: Record<
  ChequeStatus,
  { label: string; color: IBadgeColor }
> = {
  pending: { label: "در انتظار", color: "warning" },
  settled: { label: "وصول‌شده", color: "success" },
  bounced: { label: "برگشتی", color: "error" },
  cancelled: { label: "باطل‌شده", color: "neutral" },
  endorsed: { label: "واگذارشده", color: "primary" },
};

export const CHEQUE_STATUS_OPTIONS = (
  Object.keys(CHEQUE_STATUS_META) as ChequeStatus[]
).map((id) => ({
  id,
  label: CHEQUE_STATUS_META[id].label,
}));

export const getChequeType = (type?: string | null): ChequeType | null => {
  if (type === "received" || type === "issued") return type;
  return null;
};

export const getChequeStatus = (
  status?: string | null,
): ChequeStatus | null => {
  if (
    status === "pending" ||
    status === "settled" ||
    status === "bounced" ||
    status === "cancelled" ||
    status === "endorsed"
  ) {
    return status;
  }
  return null;
};
