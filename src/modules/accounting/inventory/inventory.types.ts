import type { IBadgeColor } from "st/components/Badge";

export type InventoryStatus = "active" | "inactive";

export type AccountingInventoryItem = {
  id: string;
  code?: string | null;
  name: string;
  unit: string;
  isActive: boolean;
  quantity: number;
};

export type AccountingInventorySummary = {
  total?: number;
  outOfStock?: number;
  inStock?: number;
};

export const INVENTORY_STATUS_META: Record<
  InventoryStatus,
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  inactive: { label: "غیرفعال", color: "error" },
};

export const INVENTORY_ACTIVE_OPTIONS = [
  { id: "true", label: "فعال" },
  { id: "false", label: "غیرفعال" },
] as const;

export const getInventoryStatus = (isActive: boolean): InventoryStatus =>
  isActive ? "active" : "inactive";

export type InventoryMovementType =
  | "opening_balance"
  | "purchase"
  | "purchase_return"
  | "sale"
  | "waste"
  | "manual_adjustment"
  | "manual_consumption";

export type AccountingInventoryMovement = {
  id: string;
  date: string;
  type: InventoryMovementType | string;
  quantityIn?: number | null;
  quantityOut?: number | null;
  balance?: number | null;
  reason?: string | null;
  description?: string | null;
  invoiceNumber?: string | null;
};

const MOVEMENT_TYPE_LABELS: Record<InventoryMovementType, string> = {
  opening_balance: "موجودی اولیه",
  purchase: "خرید",
  purchase_return: "برگشت از خرید",
  sale: "فروش",
  waste: "ضایعات",
  manual_adjustment: "اصلاح دستی",
  manual_consumption: "مصرف دستی",
};

export const movementTypeLabel = (type?: string | null) => {
  if (!type?.trim()) return "—";
  return MOVEMENT_TYPE_LABELS[type as InventoryMovementType] ?? type;
};

export type AccountingInventoryReportItem = {
  id: string;
  name: string;
  unit: string;
  inward: number;
  outward: number;
  quantity: number;
  waste: number;
  movements: number;
  stocktakes: number;
};

export type AccountingInventoryStocktakeLine = {
  productId: string;
  actualQuantity: number;
};
