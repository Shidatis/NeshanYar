import type { IBadgeColor } from "st/components/Badge";

export type PartyRole = "customer" | "supplier" | "personnel";
export type PartyStatus = "active" | "inactive";

export type AccountingParty = {
  id: string;
  fullName: string;
  phone?: string | null;
  role: PartyRole;
  createdAt?: string | null;
  updatedAt?: string | null;
  status: PartyStatus;
  lastChangedBy?: string | null;
};

export type AccountingPartiesSummary = {
  total: number;
  customers: number;
  suppliers: number;
  personnel: number;
};

export const PARTY_ROLE_META: Record<
  PartyRole,
  { label: string; color: IBadgeColor }
> = {
  customer: { label: "مشتریان", color: "primary" },
  supplier: { label: "تامین‌کنندگان", color: "accent" },
  personnel: { label: "پرسنل", color: "success" },
};

export const PARTY_STATUS_META: Record<
  PartyStatus,
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  inactive: { label: "غیرفعال", color: "error" },
};
