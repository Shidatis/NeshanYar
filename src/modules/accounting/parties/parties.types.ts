import type { IBadgeColor } from "st/components/Badge";

export type PartyRole = "customer" | "supplier" | "personnel";
export type PartyStatus = "active" | "inactive";

export type AccountingParty = {
  id: string;
  name: string;
  mobile: string;
  isCustomer: boolean;
  isSupplier: boolean;
  isPersonnel: boolean;
  isActive: boolean;
  balance: string;
  createdAt: string;
  updatedAt: string;
};

export type AccountingPartiesSummary = {
  total: number;
  customers: number;
  suppliers: number;
  personnel: number;
};

type PartyRoleFlag = keyof Pick<
  AccountingParty,
  "isCustomer" | "isSupplier" | "isPersonnel"
>;

export const PARTY_ROLE_META: Record<
  PartyRole,
  { label: string; color: IBadgeColor; flag: PartyRoleFlag }
> = {
  customer: { label: "مشتریان", color: "primary", flag: "isCustomer" },
  supplier: { label: "تامین‌کنندگان", color: "accent", flag: "isSupplier" },
  personnel: { label: "پرسنل", color: "success", flag: "isPersonnel" },
};

export const PARTY_STATUS_META: Record<
  PartyStatus,
  { label: string; color: IBadgeColor }
> = {
  active: { label: "فعال", color: "success" },
  inactive: { label: "غیرفعال", color: "error" },
};

export const getPartyRoles = (
  party: Pick<AccountingParty, "isCustomer" | "isSupplier" | "isPersonnel">,
): PartyRole[] =>
  (Object.keys(PARTY_ROLE_META) as PartyRole[]).filter(
    (role) => party[PARTY_ROLE_META[role].flag],
  );

export const getPartyStatus = (isActive: boolean): PartyStatus =>
  isActive ? "active" : "inactive";
