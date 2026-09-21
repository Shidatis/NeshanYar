"use client";

import type { ComponentType } from "react";
import { AllTab, type TabKey } from "st/constants/tabular";
import type { SvgIcon } from "st/icons/icon.types";
import NavItem from "../NavItem";
import { homeNavItem, type HomeNavItemVariants } from "./styles";

type HomeNavItemProps = Pick<HomeNavItemVariants, "variant" | "iconPosition" | "size"> & {
  itemKey: TabKey;
  icon?: ComponentType<SvgIcon>;
  selected: boolean;
  disabled?: boolean;
  onNavigate?: () => void;
  radius?: "rounded" | "default";
  size?: "small" | "large";
};

const HomeNavItem = ({
  itemKey,
  icon: Icon,
  selected,
  variant,
  iconPosition,
  disabled = false,
  radius,
  size,
  onNavigate,
}: HomeNavItemProps) => (
  <NavItem
    itemKey={itemKey}
    selected={selected}
    disabled={disabled}
    onNavigate={onNavigate}
    className={homeNavItem({ variant, iconPosition, radius, disabled, size })}
  >
    {Icon && <Icon width={20} height={20} className="shrink-0" aria-hidden />}
    <span>{AllTab[itemKey].label}</span>
  </NavItem>
);

export default HomeNavItem;
