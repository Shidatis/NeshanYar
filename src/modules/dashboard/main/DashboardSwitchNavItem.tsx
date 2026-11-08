"use client";
import { IconShieldCheck, IconUser } from "icons";
import { usePathname } from "next/navigation";
import { SidebarNavItem } from "st/components/Navigation";

/** Switches between the user dashboard and the admin dashboard (/admin). No role check. */
const DashboardSwitchNavItem = ({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) => {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  return (
    <SidebarNavItem
      itemKey={isAdmin ? "switchToUser" : "switchToAdmin"}
      icon={isAdmin ? IconUser : IconShieldCheck}
      selected={false}
      collapsed={collapsed}
      onNavigate={onNavigate}
    />
  );
};

export default DashboardSwitchNavItem;
