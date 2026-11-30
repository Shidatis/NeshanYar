import type { IBadgeColor } from "st/components/Badge";

export type InvoiceType = "sale" | "purchase";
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
};

export const INVOICE_STATUS_META: Record<
  InvoiceStatus,
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  cancelled: { label: "باطل شده", color: "error" },
};

export const INVOICE_FORM_COPY: Record<
  InvoiceType,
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

export const INVOICE_PARTY_ROLE: Record<InvoiceType, "customer" | "supplier"> = {
  sale: "customer",
  purchase: "supplier",
};

export const SHIPPING_PAYER_OPTIONS = [
  { id: "none", label: "بدون باربری" },
  { id: "supplier", label: "عهده تامین‌کننده" },
  { id: "shop", label: "عهده فروشگاه" },
] as const;
