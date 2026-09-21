"use client";

import type { ComponentType } from "react";
import { cn } from "st/utils/utils";
import { AllTab, type TabKey } from "st/constants/tabular";
import type { SvgIcon } from "st/icons/icon.types";
import NavGroup from "../NavGroup";
import HomeNavItem from "./NavItem";
import { homeNavItem, type HomeNavItemVariants } from "./styles";

type HomeNavGroupProps = Pick<HomeNavItemVariants, "variant" | "iconPosition"> & {
  itemKey: TabKey;
  icon?: ComponentType<SvgIcon>;
  childKeys: TabKey[];
  selectedKey: TabKey;
  expanded: boolean;
  disabled?: boolean;
  onToggle: () => void;
  onExpand: () => void;
  onNavigate?: () => void;
  radius?: "rounded" | "default";
  size?: "small" | "large";
};

const HomeNavGroup = ({
  itemKey,
  icon: Icon,
  childKeys,
  selectedKey,
  expanded,
  variant,
  iconPosition,
  disabled = false,
  onToggle,
  onExpand,
  onNavigate,
  radius,
  size,
}: HomeNavGroupProps) => (
  <NavGroup
    childKeys={childKeys}
    selectedKey={selectedKey}
    expanded={expanded}
    disabled={disabled}
    onToggle={onToggle}
    onExpand={onExpand}
    onNavigate={onNavigate}
    rowClassName={homeNavItem({ variant, iconPosition, radius, disabled, size })}
    triggerClassName={cn(
      "gap-8x px-16x py-8x",
      iconPosition === "end" && "flex-row-reverse justify-between",
    )}
    toggleClassName="px-12x py-8x"
    listClassName="gap-4x p-8x border-border-brandSubtle mt-8x rounded-6r border"
    label={
      <>
        {Icon && <Icon width={20} height={20} className="shrink-0" aria-hidden />}
        <span>{AllTab[itemKey].label}</span>
      </>
    }
    renderChild={(childKey, selected) => (
      <HomeNavItem
        itemKey={childKey}
        variant={variant}
        iconPosition={iconPosition}
        radius={radius}
        size={size}
        selected={selected}
        onNavigate={onNavigate}
      />
    )}
  />
);

export default HomeNavGroup;
