import type { IBadgeColor } from "st/components/Badge";

export type InvoiceType =
  | "sale"
  | "purchase"
  | "sales_return"
  | "purchase_return"
  | "waste";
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
  lastChangedBy?: string | null;
};

export type AccountingInvoiceDetailItem = {
  id?: string | null;
  productId: string;
  productName?: string | null;
  name?: string | null;
  title?: string | null;
  unit?: string | null;
  product?: {
    id?: string | null;
    name?: string | null;
    title?: string | null;
    unit?: string | null;
  } | null;
  quantity: number;
  unitPrice: number;
  discountAmount?: number | null;
  isTaxExempt?: boolean | null;
  returnedQuantity?: number | null;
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
  productName?: string | null;
  unit?: string | null;
  quantity: number;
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
  discountAmount?: number | null;
  totalAmount?: number | null;
  finalAmount?: number | null;
  taxAmount?: number | null;
  isCancelled?: boolean | null;
  status?: InvoiceStatus | null;
  createdAt?: string | null;
  lastChangedBy?: string | null;
  scaffoldingCost?: number | null;
  installationCost?: number | null;
  saleFreightCost?: number | null;
  freightAmount?: number | null;
  freightPayer?: "none" | "supplier" | "shop" | string | null;
  items?: AccountingInvoiceDetailItem[] | null;
  materials?: AccountingInvoiceDetailMaterial[] | null;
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
