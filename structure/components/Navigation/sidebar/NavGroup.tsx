"use client";

import { useState } from "react";
import { AllTab, type TabKey } from "st/constants/tabular";
import { cn } from "st/utils/utils";
import type { NavItemConfig } from "st/constants/Sidebar";
import NavGroup from "../NavGroup";
import SidebarNavItem from "./NavItem";
import { sidebarNavItem } from "./styles";

type SidebarNavGroupProps = {
  item: NavItemConfig;
  selectedKey: TabKey;
  collapsed: boolean;
  onNavigate?: () => void;
};

const SidebarNavGroup = ({
  item,
  selectedKey,
  collapsed,
  onNavigate,
}: SidebarNavGroupProps) => {
  const children = item.children ?? [];
  const isActive = children.includes(selectedKey);
  const [override, setOverride] = useState<boolean | undefined>();
  const expanded = !collapsed && (override ?? isActive);
  const label = AllTab[item.key].label;

  return (
    <NavGroup
      childKeys={children}
      selectedKey={selectedKey}
      expanded={expanded}
      collapsed={collapsed}
      hideToggleWhenCollapsed
      onExpand={() => setOverride(true)}
      onToggle={() => setOverride(!expanded)}
      triggerAriaLabel={label}
      triggerTitle={collapsed ? label : undefined}
      rowClassName={sidebarNavItem({ collapsed })}
      triggerClassName={cn(
        "gap-8x",
        collapsed ? "justify-center" : " py-12x",
      )}
      toggleClassName="px-12x py-12x"
      listClassName="gap-4x p-8x"
      label={
        <>
          {item.icon && <item.icon width={20} height={20} className="shrink-0 cursor-pointer" aria-hidden />}
          {!collapsed && <span className="truncate">{label}</span>}
        </>
      }
      renderChild={(childKey, selected) => (
        <SidebarNavItem
          itemKey={childKey}
          selected={selected}
          collapsed={false}
          level="sub"
          onNavigate={onNavigate}
        />
      )}
    />
  );
};

export default SidebarNavGroup;
