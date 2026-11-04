/** GET /proformas/public/{token} — public (unauthenticated) proforma view. */
export type PublicProformaItem = {
  kind: string;
  kindLabel: string;
  title: string;
  spec: Record<string, unknown>;
  categoryLabel: string;
  quantity: number;
  unitPriceToman: number;
  lineTotalToman: number;
};

export type PublicProformaPaymentTerm = {
  key: string;
  label: string;
  startPercent: number;
  endPercent: number;
};

export type PublicProforma = {
  codeLabel: string;
  title: string;
  workspaceName: string;
  status: string;
  statusLabel: string;
  customerName: string;
  customerPhone: string;
  issuedAt: string;
  workspacePhone: string;
  validUntil: string;
  paymentTerm: PublicProformaPaymentTerm | null;
  discountPercent: number;
  subtotalToman: number;
  discountToman: number;
  finalToman: number;
  items: PublicProformaItem[];
};

export type PublicProformaResponse = PublicProforma | { data: PublicProforma };

export const unwrapPublicProforma = (
  res?: PublicProformaResponse | null,
): PublicProforma | undefined => {
  if (!res) return undefined;
  return "data" in res ? res.data : res;
};
