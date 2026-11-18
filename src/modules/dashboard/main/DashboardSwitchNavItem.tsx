"use client";
import { IconShieldCheck, IconUser } from "icons";
import { usePathname } from "next/navigation";
import { SidebarNavItem } from "st/components/Navigation";
import { useUserStore } from "st/store/user";

const DashboardSwitchNavItem = ({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) => {
  const pathname = usePathname();
  const role = useUserStore((s) => s.user?.role);
  const isAdminUser = role === "admin";
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (!isAdminUser) return null;

  return (
    <SidebarNavItem
      itemKey={isAdminRoute ? "switchToUser" : "switchToAdmin"}
      icon={isAdminRoute ? IconUser : IconShieldCheck}
      selected={false}
      collapsed={collapsed}
      onNavigate={onNavigate}
    />
  );
};

export default DashboardSwitchNavItem;
