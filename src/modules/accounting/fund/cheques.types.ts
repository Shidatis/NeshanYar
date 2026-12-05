import type { IBadgeColor } from "st/components/Badge";

export type ChequeType = "received" | "issued";
export type ChequeStatus = "pending" | "settled" | "bounced" | "cancelled";

export type AccountingCheque = {
  id: string;
  type: ChequeType;
  number?: string | null;
  bankName?: string | null;
  sayadId?: string | null;
  partyId?: string | null;
  partyName?: string | null;
  amount?: number | null;
  dueDate?: string | null;
  status: ChequeStatus;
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
};

export type SettleChequeBody = {
  date: string;
  treasuryAccountId: string;
};

export type EndorseChequeBody = {
  recipientPartyId: string;
  date: string;
  reason?: string;
};

/** UI shape for cheque history rows; wire when backend is ready. */
export type ChequeHistoryEntry = {
  id: string;
  date?: string | null;
  fromStatus?: string | null;
  toStatus?: string | null;
  reason?: string | null;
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

export type ChequeBookLeaf = {
  id: string;
  leafNumber?: string | null;
  status?: string | null;
  chequeId?: string | null;
  amount?: number | null;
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
    status === "cancelled"
  ) {
    return status;
  }
  return null;
};
