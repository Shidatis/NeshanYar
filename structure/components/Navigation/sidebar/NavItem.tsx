"use client";

import type { ComponentType } from "react";
import { AllTab, type TabKey } from "st/constants/tabular";
import { cn } from "st/utils/utils";
import type { SvgIcon } from "st/icons/icon.types";
import { useUserStore } from "st/store/user";
import NavItem from "../NavItem";
import { sidebarNavItem } from "./styles";

type SidebarNavItemProps = {
  itemKey: TabKey;
  icon?: ComponentType<SvgIcon>;
  selected: boolean;
  collapsed: boolean;
  level?: "root" | "sub";
  onNavigate?: () => void;
};

const SidebarNavItem = ({
  itemKey,
  icon: Icon,
  selected,
  collapsed,
  level = "root",
  onNavigate,
}: SidebarNavItemProps) => {
  const label = AllTab[itemKey].label;
  const { user } = useUserStore();
  const unreadCount =
    itemKey === "chatroom" ? (user?.unreadConversationCount ?? 0) : 0;
  const showUnread = unreadCount > 0;
  const ariaLabel = showUnread
    ? `${label}، ${unreadCount} پیام جدید`
    : label;

  return (
    <NavItem
      itemKey={itemKey}
      selected={selected}
      onNavigate={onNavigate}
      className={cn(sidebarNavItem({ collapsed, level }), "relative")}
      title={collapsed ? ariaLabel : undefined}
      ariaLabel={ariaLabel}
    >
      {Icon && (
        <span className="relative shrink-0">
          <Icon
            width={20}
            height={20}
            className="shrink-0 motion-safe:group-hover/nav:-translate-x-[2px] motion-safe:group-hover/nav:transition-transform motion-safe:group-hover/nav:duration-150"
            color=""
            aria-hidden
          />
          {showUnread && collapsed && (
            <span
              aria-hidden
              className="body-xs text-font-accent border-border-accent bg-surface-accentSubtle pointer-events-none absolute -end-2 -top-2 flex size-5 items-center justify-center rounded-full border-2 leading-none font-bold"
            >
              {unreadCount}
            </span>
          )}
        </span>
      )}
      {!collapsed && <span className="truncate">{label}</span>}
      {showUnread && !collapsed && (
        <span
          aria-hidden
          className="body-xs text-font-accent border-border-accent bg-surface-accentSubtle ms-auto flex size-6 shrink-0 items-center justify-center rounded-full border-2 leading-none font-bold"
        >
          {unreadCount}
        </span>
      )}
    </NavItem>
  );
};

export default SidebarNavItem;
