import type { IBadgeColor } from "st/components/Badge";

export type InvoiceType =
  "sale" | "purchase" | "sales_return" | "purchase_return" | "waste";
export type InvoiceFormType = "sale" | "purchase";
export type InvoiceStatus = "active" | "cancelled";

export type AccountingInvoice = {
  id: string;
  number: string;
  invoiceDate?: string | null;
  type: InvoiceType;
  personName?: string | null;
  finalAmount?: number | null;
  createdAt?: string | null;
  status: InvoiceStatus;
  isCancelled?: boolean | null;
  hasReturns?: boolean | null;
  updatedByName?: string | null;
};

export type ApiDecimal = number | string | null | undefined;

export const readDecimal = (value: unknown) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(/,/g, ""));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export const readDefaultVatRate = (response: unknown) => {
  const record =
    response && typeof response === "object"
      ? (response as Record<string, unknown>)
      : null;
  const nested =
    record?.data && typeof record.data === "object"
      ? (record.data as Record<string, unknown>)
      : null;
  return readDecimal(nested?.defaultVatRate ?? record?.defaultVatRate);
};

export const vatAmount = (base: number, rate: number) =>
  Math.round(Math.max(0, base) * rate) / 100;

export type AccountingInvoiceDetailItem = {
  id?: string | null;
  productId: string;
  productName?: string | null;
  name?: string | null;
  title?: string | null;
  unit?: string | null;
  isService?: boolean | null;
  purchaseUnit?: string | null;
  stockUnitsPerPurchaseUnit?: number | string | null;
  product?: {
    id?: string | null;
    name?: string | null;
    title?: string | null;
    unit?: string | null;
  } | null;
  quantity: number | string;
  unitPrice: number | string;
  discountAmount?: ApiDecimal;
  taxAmount?: ApiDecimal;
  taxRate?: ApiDecimal;
  isTaxExempt?: boolean | null;
  returnedQuantity?: ApiDecimal;
  remainingQuantity?: ApiDecimal;
  lineTotal?: ApiDecimal;
};

const itemText = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : "";

export const invoiceItemName = (item: AccountingInvoiceDetailItem) =>
  itemText(item.productName) ||
  itemText(item.name) ||
  itemText(item.title) ||
  itemText(item.product?.name) ||
  itemText(item.product?.title);

export const invoiceItemUnit = (item: AccountingInvoiceDetailItem) =>
  itemText(item.unit) || itemText(item.product?.unit);

export type AccountingInvoiceDetailMaterial = {
  productId: string;
  name?: string | null;
  productName?: string | null;
  unit?: string | null;
  quantity: number | string;
  costPerStockUnit?: ApiDecimal;
};

export type AccountingInvoiceReturnItem = {
  name?: string | null;
  unit?: string | null;
  quantity?: ApiDecimal;
  discountAmount?: ApiDecimal;
  taxAmount?: ApiDecimal;
  totalAmount?: ApiDecimal;
};

export type AccountingInvoiceReturnRecord = {
  id: string;
  number?: string | null;
  date?: string | null;
  description?: string | null;
  totalAmount?: ApiDecimal;
  items?: AccountingInvoiceReturnItem[] | null;
};

export type AccountingInvoiceDetail = {
  id: string;
  number?: string | null;
  type: InvoiceType;
  date?: string | null;
  invoiceDate?: string | null;
  partyId?: string | null;
  partyName?: string | null;
  personName?: string | null;
  partyMobile?: string | null;
  description?: string | null;
  discountAmount?: ApiDecimal;
  totalAmount?: ApiDecimal;
  finalAmount?: ApiDecimal;
  taxAmount?: ApiDecimal;
  isCancelled?: boolean | null;
  cancellationReason?: string | null;
  status?: InvoiceStatus | null;
  createdAt?: string | null;
  updatedByName?: string | null;
  lastChangedBy?: string | null;
  scaffoldingCost?: ApiDecimal;
  scaffoldingOnCustomer?: boolean | null;
  installationCost?: ApiDecimal;
  installationOnCustomer?: boolean | null;
  saleFreightCost?: ApiDecimal;
  saleFreightOnCustomer?: boolean | null;
  freightAmount?: ApiDecimal;
  freightPayer?: "none" | "supplier" | "shop" | string | null;
  originalInvoiceId?: string | null;
  items?: AccountingInvoiceDetailItem[] | null;
  materials?: AccountingInvoiceDetailMaterial[] | null;
  returns?: AccountingInvoiceReturnRecord[] | null;
};

export type AccountingInvoicesSummary = {
  total: number;
  sales: number;
  purchases: number;
  cancelled: number;
};

export const INVOICE_TYPE_META: Record<
  InvoiceType,
  { label: string; color: IBadgeColor }
> = {
  sale: { label: "فروش", color: "success" },
  purchase: { label: "خرید", color: "accent" },
  sales_return: { label: "برگشت از فروش", color: "warning" },
  purchase_return: { label: "برگشت از خرید", color: "info" },
  waste: { label: "ضایعات", color: "error" },
};

/** Types shown in the main invoices list/filter. Returns only appear under the parent invoice history. */
export const INVOICE_LIST_TYPES = ["sale", "purchase", "waste"] as const;

export type InvoiceListType = (typeof INVOICE_LIST_TYPES)[number];

export const INVOICE_LIST_TYPE_OPTIONS = INVOICE_LIST_TYPES.map((id) => ({
  id,
  label: INVOICE_TYPE_META[id].label,
}));

export const INVOICE_STATUS_META: Record<
  InvoiceStatus,
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  cancelled: { label: "باطل شده", color: "error" },
};

export const INVOICE_FORM_COPY: Record<
  InvoiceFormType,
  {
    title: string;
    subtitle: string;
    partyLabel: string;
    partyPlaceholder: string;
    partyEmptyTitle: string;
    partyEmptyDescription: string;
    itemsTitle: string;
    submitLabel: string;
  }
> = {
  sale: {
    title: "ثبت فاکتور فروش",
    subtitle: "اطلاعات فاکتور فروش را ثبت کنید",
    partyLabel: "مشتری",
    partyPlaceholder: "مشتری را انتخاب کنید",
    partyEmptyTitle: "مشتری پیدا نشد!",
    partyEmptyDescription: "برای افزودن شخص، روی دکمه + کلیک کنید.",
    itemsTitle: "اقلام فاکتور",
    submitLabel: "افزودن فاکتور",
  },
  purchase: {
    title: "ثبت فاکتور خرید",
    subtitle: "اطلاعات فاکتور خرید را ثبت کنید",
    partyLabel: "تامین‌کننده",
    partyPlaceholder: "تامین‌کننده را انتخاب کنید",
    partyEmptyTitle: "تامین‌کننده پیدا نشد!",
    partyEmptyDescription: "برای افزودن شخص، روی دکمه + کلیک کنید.",
    itemsTitle: "اقلام فاکتور",
    submitLabel: "افزودن فاکتور",
  },
};

export const INVOICE_PARTY_ROLE: Record<
  InvoiceFormType,
  "customer" | "supplier"
> = {
  sale: "customer",
  purchase: "supplier",
};

export const SHIPPING_PAYER_OPTIONS = [
  { id: "none", label: "بدون باربری" },
  { id: "supplier", label: "عهده تامین‌کننده" },
  { id: "shop", label: "عهده فروشگاه" },
] as const;

export type AvailablePaymentLine = {
  treasuryAccountId?: string | null;
  treasuryAccountName?: string | null;
  amount?: ApiDecimal;
};

export type AvailablePayment = {
  paymentId: string;
  date?: string | null;
  accountName?: string | null;
  amount?: ApiDecimal;
  description?: string | null;
  availableAmount?: ApiDecimal;
  allocatedToInvoice?: ApiDecimal;
  lines?: AvailablePaymentLine[] | null;
};

export type AvailableCheque = {
  id: string;
  number?: string | null;
  bankName?: string | null;
  amount?: ApiDecimal;
  dueDate?: string | null;
  allocatedHere?: ApiDecimal;
  availableAmount?: ApiDecimal;
};

export const unwrapAvailablePayments = (
  response: unknown,
): AvailablePayment[] => {
  if (!response || typeof response !== "object") return [];
  const data = (response as { data?: unknown }).data;
  if (!Array.isArray(data)) return [];
  return data.filter(
    (item): item is AvailablePayment =>
      !!item &&
      typeof item === "object" &&
      typeof (item as AvailablePayment).paymentId === "string",
  );
};

export const unwrapAvailableCheques = (
  response: unknown,
): AvailableCheque[] => {
  if (!response || typeof response !== "object") return [];
  const data = (response as { data?: unknown }).data;
  if (!data || typeof data !== "object" || Array.isArray(data)) return [];
  const cheques = (data as { cheques?: unknown }).cheques;
  if (!Array.isArray(cheques)) return [];
  return cheques.filter(
    (item): item is AvailableCheque =>
      !!item &&
      typeof item === "object" &&
      typeof (item as AvailableCheque).id === "string",
  );
};
