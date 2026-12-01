import type { IBadgeColor } from "st/components/Badge";

export type ChequeType = "received" | "issued";
export type ChequeStatus =
  | "pending"
  | "cleared"
  | "transferred"
  | "bounced"
  | "returned";

export type AccountingCheque = {
  id: string;
  type: ChequeType;
  number?: string | null;
  bankName?: string | null;
  partyName?: string | null;
  amount?: number | null;
  dueDate?: string | null;
  status: ChequeStatus;
  updatedAt?: string | null;
};

export const CHEQUE_TYPE_META: Record<
  ChequeType,
  { label: string; color: IBadgeColor }
> = {
  received: { label: "دریافتی", color: "primary" },
  issued: { label: "پرداختی", color: "accent" },
};

export const CHEQUE_STATUS_META: Record<
  ChequeStatus,
  { label: string; color: IBadgeColor }
> = {
  pending: { label: "در انتظار", color: "warning" },
  cleared: { label: "وصول‌شده", color: "success" },
  transferred: { label: "واگذارشده", color: "info" },
  bounced: { label: "برگشتی", color: "error" },
  returned: { label: "مستردشده", color: "neutral" },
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
    status === "cleared" ||
    status === "transferred" ||
    status === "bounced" ||
    status === "returned"
  ) {
    return status;
  }
  return null;
};
