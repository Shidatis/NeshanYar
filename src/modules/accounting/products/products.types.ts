import type { IBadgeColor } from "st/components/Badge";

export type ProductType = "goods" | "service";
export type ProductStatus = "active" | "inactive";

export type AccountingProductOpeningStock = {
  quantity: number | string;
  unitCost: number | string;
  value?: number | string | null;
  date?: string | null;
};

export const toFiniteNumber = (value: unknown) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim()) {
    const n = Number(value.replace(/,/g, ""));
    return Number.isFinite(n) ? n : null;
  }
  return null;
};

export const toPlainNumberString = (value: unknown) => {
  const n = toFiniteNumber(value);
  return n == null ? "" : String(n);
};

export type AccountingProduct = {
  id: string;
  code: string;
  name: string;
  isService: boolean;
  unit: string;
  purchaseUnit?: string | null;
  stockUnitsPerPurchaseUnit?: number | null;
  defaultSalePrice?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  isActive: boolean;
  updatedByName?: string | null;
  imageUrl?: string | null;
  openingStock?: AccountingProductOpeningStock | null;
};

export type AccountingProductsSummary = {
  total: number;
  products: number;
  services: number;
  active: number;
};

export const PRODUCT_TYPE_META: Record<
  ProductType,
  { label: string; color: IBadgeColor }
> = {
  goods: { label: "کالا", color: "accent" },
  service: { label: "خدمت", color: "success" },
};

export const PRODUCT_STATUS_META: Record<
  ProductStatus,
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  inactive: { label: "غیرفعال", color: "error" },
};

export const PRODUCT_SERVICE_OPTIONS = [
  { id: "false", label: "کالا" },
  { id: "true", label: "خدمت" },
] as const;

export const PRODUCT_ACTIVE_OPTIONS = [
  { id: "true", label: "فعال" },
  { id: "false", label: "غیرفعال" },
] as const;

export const PRODUCT_UNIT_OPTIONS = [
  { id: "تعداد", label: "تعداد" },
  { id: "متراژ", label: "متراژ" },
  { id: "سانتی‌متر مربع", label: "سانتی‌متر مربع" },
  { id: "وزن", label: "وزن" },
  { id: "بسته", label: "بسته" },
  { id: "مورد", label: "مورد" },
  { id: "ساعت", label: "ساعت" },
  { id: "متر", label: "متر" },
] as const;

export const getProductType = (isService: boolean): ProductType =>
  isService ? "service" : "goods";

export const getProductStatus = (isActive: boolean): ProductStatus =>
  isActive ? "active" : "inactive";
