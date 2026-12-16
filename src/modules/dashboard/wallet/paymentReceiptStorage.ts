import type { PaymentVerifyKind } from "./wallet.types";

const PAYMENT_RECEIPT_KEY = "neshanyar:payment-receipt";

export type PaymentReceiptDraft = {
  kind: PaymentVerifyKind;
  amountToman: number;
  authority: string;
  startedAt: string;
};

const isPaymentVerifyKind = (value: unknown): value is PaymentVerifyKind =>
  value === "subscription" || value === "sms" || value === "topup";

const isPaymentReceiptDraft = (value: unknown): value is PaymentReceiptDraft => {
  if (!value || typeof value !== "object") return false;
  const draft = value as PaymentReceiptDraft;
  return (
    isPaymentVerifyKind(draft.kind) &&
    typeof draft.amountToman === "number" &&
    Number.isFinite(draft.amountToman) &&
    typeof draft.authority === "string" &&
    draft.authority.length > 0 &&
    typeof draft.startedAt === "string" &&
    draft.startedAt.length > 0
  );
};

export function savePaymentReceiptDraft(
  draft: Omit<PaymentReceiptDraft, "startedAt"> & { startedAt?: string },
): void {
  if (typeof window === "undefined") return;

  const payload: PaymentReceiptDraft = {
    kind: draft.kind,
    amountToman: draft.amountToman,
    authority: draft.authority,
    startedAt: draft.startedAt ?? new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(PAYMENT_RECEIPT_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota / private mode
  }
}

export function readPaymentReceiptDraft(
  authority?: string | null,
): PaymentReceiptDraft | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(PAYMENT_RECEIPT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isPaymentReceiptDraft(parsed)) return null;
    if (authority && parsed.authority !== authority) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPaymentReceiptDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PAYMENT_RECEIPT_KEY);
  } catch {
    // ignore
  }
}
