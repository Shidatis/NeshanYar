import { readProformaItemPricing } from "@/modules/dashboard/pricing/form/result/toPricingResultView";
import type { ProformaDetail, ProformaStatus } from "../proforma.types";

export type PerformaInvoiceItemRow = {
  id: string;
  description: string;
  descriptionSub?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  kind?: string;
  priceCalculationId?: string;
  calculationInput?: unknown;
  calculationSnapshot?: unknown;
};

export type PerformaInvoiceDetailData = {
  id: string;
  code: string;
  status: ProformaStatus;
  statusLabel: string;
  sendHint: string;
  customerName: string;
  customerFullName: string;
  customerPhone: string;
  customerId?: string;
  saleOpTitle: string;
  saleOpStage: string;
  saleOpValue: number;
  saleOpId?: string;
  ownerName: string;
  paymentAdvancePercent: number;
  paymentRemainPercent: number;
  validityDays: number;
  items: PerformaInvoiceItemRow[];
  itemsSubtotal: number;
  discount: number;
  extraCosts: number;
  finalAmount: number;
};

const daysBetween = (from?: string | null, to?: string | null) => {
  if (!from || !to) return 0;
  const diff = new Date(to).getTime() - new Date(from).getTime();
  return Number.isFinite(diff) ? Math.max(0, Math.round(diff / 86_400_000)) : 0;
};

export const toDetailData = (d: ProformaDetail): PerformaInvoiceDetailData => ({
  id: d.id,
  code: d.code,
  status: d.status as ProformaStatus,
  statusLabel: d.statusLabel,
  sendHint: d.nextAction
    ? `${d.nextAction.title}. ${d.nextAction.description}`
    : "",
  customerName: d.customer?.fullName ?? "---",
  customerFullName: d.customer?.fullName ?? "---",
  customerPhone: d.customer?.primaryPhone ?? "",
  customerId: d.customer?.id,
  saleOpTitle: d.opportunity?.title ?? "---",
  saleOpStage: d.opportunity?.stageLabel ?? "",
  saleOpValue: d.opportunity?.approximateValueToman ?? 0,
  saleOpId: d.opportunity?.id,
  ownerName: d.owner?.fullName ?? "",
  paymentAdvancePercent: d.paymentTerm?.startPercent ?? 0,
  paymentRemainPercent: d.paymentTerm?.endPercent ?? 0,
  validityDays: daysBetween(d.createdAt, d.validUntil),
  items: (d.items ?? []).map((item) => ({
    id: item.id,
    description: item.title,
    descriptionSub: item.spec,
    quantity: item.quantity,
    unitPrice: item.unitPriceToman,
    totalPrice: item.lineTotalToman,
    kind: item.kind,
    ...readProformaItemPricing(item),
  })),
  itemsSubtotal: d.subtotalToman,
  discount: d.discountToman,
  extraCosts: 0,
  finalAmount: d.finalToman,
});
