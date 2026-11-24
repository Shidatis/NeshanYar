"use client";

import { IconLogout } from "icons";
import { sidebarNavItem } from "st/components/Navigation/sidebar/styles";
import { cn } from "st/utils/utils";
import { logout } from "./AccountMenu";

const LogoutNavButton = ({
  collapsed = false,
  onPress,
}: {
  collapsed?: boolean;
  onPress?: () => void;
}) => (
  <button
    type="button"
    aria-label="خروج از حساب"
    title={collapsed ? "خروج از حساب" : undefined}
    className={cn(
      sidebarNavItem({ collapsed }),
      "text-font-error hover:bg-surface-errorSubtle hover:text-font-error",
    )}
    onClick={() => {
      onPress?.();
      void logout();
    }}
  >
    <IconLogout width={20} height={20} className="shrink-0" color="" aria-hidden />
    {!collapsed && <span className="truncate">خروج از حساب</span>}
  </button>
);

export default LogoutNavButton;
