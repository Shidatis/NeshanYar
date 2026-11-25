import type { IBadgeColor } from "st/components/Badge";

export type ProductType = "goods" | "service";
export type ProductStatus = "active" | "inactive";

export type AccountingProduct = {
  id: string;
  code: string;
  name: string;
  type: ProductType;
  unit: string;
  saleUnit?: string | null;
  conversionRatio?: number | null;
  defaultSalePrice?: number | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  status: ProductStatus;
  lastChangedBy?: string | null;
};

export type AccountingProductsSummary = {
  total: number;
  goods: number;
  services: number;
  inactive: number;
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

export const PRODUCT_UNIT_OPTIONS = [
  { id: "عدد", label: "عدد" },
  { id: "متر", label: "متر" },
  { id: "بسته", label: "بسته" },
  { id: "کیلوگرم", label: "کیلوگرم" },
  { id: "ورق", label: "ورق" },
  { id: "ساعت", label: "ساعت" },
] as const;
