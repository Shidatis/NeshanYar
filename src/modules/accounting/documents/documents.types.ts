import type { IBadgeColor } from "st/components/Badge";

export type DocumentSourceType =
  | "invoice"
  | "receipt"
  | "disbursement"
  | "cheque"
  | "treasury_opening"
  | "transfer"
  | "invoice_inventory"
  | "manual_stock"
  | "party_opening";

export type AccountingDocumentLine = {
  id?: string;
  accountCode?: string | null;
  treasuryAccountName?: string | null;
  /** شخص / بانک و صندوق */
  partyName?: string | null;
  debit?: string | number | null;
  credit?: string | number | null;
};

export type AccountingDocument = {
  id: string;
  sourceNumber: string;
  date: string;
  sourceDate?: string | null;
  sourceType: DocumentSourceType | string;
  sourceId?: string | null;
  debitTotal: string | number;
  creditTotal: string | number;
  description?: string | null;
  recordedTime?: string | null;
  reversesEntryId?: string | null;
  revision?: number | null;
  lines?: AccountingDocumentLine[];
};

export type AccountingDocumentsSummary = {
  documents?: number;
  debitTotal?: string | number;
  creditTotal?: string | number;
  unpricedStockMovements?: number;
};

export const DOCUMENT_SOURCE_TYPE_META: Record<
  DocumentSourceType,
  { label: string; color: IBadgeColor }
> = {
  invoice: { label: "فاکتور", color: "primary" },
  receipt: { label: "دریافت", color: "success" },
  disbursement: { label: "پرداخت", color: "warning" },
  cheque: { label: "چک", color: "info" },
  treasury_opening: { label: "افتتاحیه خزانه", color: "neutral" },
  transfer: { label: "انتقال", color: "secondary" },
  invoice_inventory: { label: "گردش انبار", color: "accent" },
  manual_stock: { label: "موجودی دستی انبار", color: "neutral" },
  party_opening: { label: "افتتاحیه طرف‌حساب", color: "neutral" },
};

export const DOCUMENT_SOURCE_TYPE_OPTIONS = Object.entries(
  DOCUMENT_SOURCE_TYPE_META,
).map(([id, { label }]) => ({ id, label }));

export const documentSourceTypeLabel = (type?: string | null) => {
  if (!type?.trim()) return "—";
  return (
    DOCUMENT_SOURCE_TYPE_META[type as DocumentSourceType]?.label ?? type
  );
};

export const documentAmount = (row: Pick<AccountingDocument, "debitTotal" | "creditTotal">) =>
  row.debitTotal ?? row.creditTotal;

export const parseAmount = (value?: string | number | null) => {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
};

export const isDocumentBalanced = (
  doc: Pick<AccountingDocument, "debitTotal" | "creditTotal">,
) => {
  const debit = parseAmount(doc.debitTotal);
  const credit = parseAmount(doc.creditTotal);
  if (debit == null || credit == null) return false;
  return debit === credit;
};

type DocumentResponse =
  | AccountingDocument
  | { data: AccountingDocument };

export const unwrapDocument = (
  data: DocumentResponse | undefined,
): AccountingDocument | undefined => {
  if (!data) return undefined;
  if ("data" in data && data.data && typeof data.data === "object") {
    return data.data;
  }
  if ("id" in data) return data;
  return undefined;
};
