"use client";

import type { ComponentType } from "react";
import { cn } from "st/utils/utils";
import { type TabKey } from "st/constants/tabular";
import type { SvgIcon } from "st/icons/icon.types";
import NavGroup from "../NavGroup";
import DashboardNavItem, { DashboardNavLabel } from "./NavItem";
import { dashboardNavItem, type DashboardNavItemVariants } from "./styles";

type DashboardNavGroupProps = Pick<DashboardNavItemVariants, "tone"> & {
  itemKey: TabKey;
  icon?: ComponentType<SvgIcon>;
  childKeys: TabKey[];
  selectedKey: TabKey;
  expanded: boolean;
  collapsed?: boolean;
  disabled?: boolean;
  onToggle: () => void;
  onExpand: () => void;
  onNavigate?: () => void;
  variant: DashboardNavItemVariants["variant"];
};

const DashboardNavGroup = ({
  itemKey,
  icon,
  childKeys,
  selectedKey,
  expanded,
  collapsed = false,
  disabled = false,
  tone,
  variant,
  onToggle,
  onExpand,
  onNavigate,
}: DashboardNavGroupProps) => (
  <NavGroup
    childKeys={childKeys}
    selectedKey={selectedKey}
    expanded={expanded}
    collapsed={collapsed}
    disabled={disabled}
    onToggle={onToggle}
    onExpand={onExpand}
    onNavigate={onNavigate}
    rowClassName={dashboardNavItem({ variant: "root", tone, collapsed, disabled })}
    triggerClassName="p-12x"
    toggleClassName={cn("p-12x", collapsed && "md:max-lg:hidden")}
    panelClassName={cn(collapsed && "md:max-lg:hidden")}
    listClassName="gap-4x p-8x border-border-brandSubtle mt-8x rounded-6r border"
    label={<DashboardNavLabel itemKey={itemKey} icon={icon} collapsed={collapsed} />}
    renderChild={(childKey, selected) => (
      <DashboardNavItem
        itemKey={childKey}
        variant={variant}
        tone={tone}
        selected={selected}
        onNavigate={onNavigate}
      />
    )}
  />
);

export default DashboardNavGroup;
