import { IconBillCheck, IconShieldCheck, IconUser } from "icons";
import type { ComponentType } from "react";
import type { NavItemConfig } from "st/constants/Sidebar";
import type { SvgIcon } from "st/icons/icon.types";

export type AppPanel = "user" | "accounting" | "admin";

export const getCurrentPanel = (pathname: string): AppPanel => {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return "admin";
  if (pathname === "/accounting" || pathname.startsWith("/accounting/")) {
    return "accounting";
  }
  return "user";
};

export const PANEL_META: Record<
  AppPanel,
  { label: string; icon: ComponentType<SvgIcon>; item: NavItemConfig }
> = {
  user: {
    label: "داشبورد کاربری",
    icon: IconUser,
    item: { key: "switchToUser", icon: IconUser },
  },
  accounting: {
    label: "حسابداری",
    icon: IconBillCheck,
    item: { key: "accountingDashboard", icon: IconBillCheck },
  },
  admin: {
    label: "پنل مدیریت",
    icon: IconShieldCheck,
    item: { key: "switchToAdmin", icon: IconShieldCheck },
  },
};

const PANEL_ORDER: AppPanel[] = ["user", "accounting", "admin"];

/** ترتیب ثابت؛ پنل فعلی حذف می‌شود. مدیریت فقط برای ادمین. */
export const getPanelSwitchItems = (
  pathname: string,
  isAdminUser: boolean,
): NavItemConfig[] => {
  const current = getCurrentPanel(pathname);

  return PANEL_ORDER.filter((panel) => {
    if (panel === current) return false;
    if (panel === "admin" && !isAdminUser) return false;
    return true;
  }).map((panel) => PANEL_META[panel].item);
};
