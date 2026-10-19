"use client";

import type { ComponentType } from "react";
import { AllTab, type TabKey } from "st/constants/tabular";
import { cn } from "st/utils/utils";
import type { SvgIcon } from "st/icons/icon.types";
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

  return (
    <NavItem
      itemKey={itemKey}
      selected={selected}
      onNavigate={onNavigate}
      className={cn(sidebarNavItem({ collapsed, level }))}
      title={collapsed ? label : undefined}
    >
      {Icon && <Icon width={20} height={20} className="shrink-0 motion-safe:group-hover/nav:-translate-x-[2px] motion-safe:group-hover/nav:transition-transform motion-safe:group-hover/nav:duration-150" color="" aria-hidden />}
      {!collapsed && <span className="truncate">{label}</span>}
    </NavItem>
  );
};

export default SidebarNavItem;
