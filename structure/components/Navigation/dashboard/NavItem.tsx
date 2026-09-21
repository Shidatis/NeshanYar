"use client";

import type { ComponentType } from "react";
import { AllTab, type TabKey } from "st/constants/tabular";
import { cn } from "st/utils/utils";
import type { SvgIcon } from "st/icons/icon.types";
import NavItem from "../NavItem";
import { dashboardNavItem, type DashboardNavItemVariants } from "./styles";

export type DashboardNavLabelProps = {
  itemKey: TabKey;
  icon?: ComponentType<SvgIcon>;
  collapsed?: boolean;
};

export const DashboardNavLabel = ({
  itemKey,
  icon: Icon,
  collapsed,
}: DashboardNavLabelProps) => {
  const label = (
    <span className={cn(collapsed && "md:max-lg:hidden")}>{AllTab[itemKey].label}</span>
  );

  if (!Icon) return label;

  return (
    <span className="gap-8x flex items-center">
      <Icon width={20} height={20} className="shrink-0" aria-hidden />
      {label}
    </span>
  );
};

type DashboardNavItemProps = DashboardNavLabelProps &
  Pick<DashboardNavItemVariants, "variant" | "tone"> & {
    selected: boolean;
    disabled?: boolean;
    onNavigate?: () => void;
    variant: DashboardNavItemVariants["variant"];
  };

const DashboardNavItem = ({
  itemKey,
  icon,
  selected,
  collapsed = false,
  variant,
  tone,
  disabled = false,
  onNavigate,
}: DashboardNavItemProps) => (
  <NavItem
    itemKey={itemKey}
    selected={selected}
    disabled={disabled}
    onNavigate={onNavigate}
    className={dashboardNavItem({ variant, tone, collapsed, disabled })}
  >
    <DashboardNavLabel itemKey={itemKey} icon={icon} collapsed={collapsed} />
  </NavItem>
);

export default DashboardNavItem;
