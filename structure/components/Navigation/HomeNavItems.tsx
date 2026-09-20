"use client";

import Link from "next/link";
import type { ComponentType } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { AllTab, type TabKey } from "st/constants/tabular";
import { getNavLink } from "st/utils/navigation";
import type { SvgIcon } from "st/icons/icon.types";

export const homeNavItem = tv({
  base: "py-8x px-16x  flex w-full cursor-pointer items-center gap-8x border border-transparent text-start outline-none transition-colors duration-300 ease-in-out",
  variants: {
    variant: {
      fill: "text-font-default hover:bg-surface-brandSubtle data-[selected=true]:bg-surface-brandMuted data-[selected=true]:text-font-brand data-[selected=true]:font-medium",
      outline:
        "text-font-default hover:border-border-brand hover:bg-surface-brandSubtle data-[selected=true]:border-border-brand data-[selected=true]:text-font-brand data-[selected=true]:bg-surface-brandMuted",
    },
    size:{
        small:"body-base",
        large:"body-md",
    },
    radius: {
      default: "rounded-8r",
      rounded:"rounded-32r",
    },
    // آیکن قبل از متن یا بعد از آن (در RTL: start سمت راست است)
    iconPosition: {
      start: "flex-row",
      end: "flex-row-reverse justify-between",
    },
    disabled: {
      true: "pointer-events-none cursor-not-allowed opacity-40",
      false: "",
    },
  },
  defaultVariants: {
    variant: "fill",
    iconPosition: "start",
    disabled: false,
    radius: "default",
    size: "small",
  },
});

export type HomeNavItemVariants = VariantProps<typeof homeNavItem>;

type HomeNavItemsProps = Pick<HomeNavItemVariants, "variant" | "iconPosition" | "size"> & {
  itemKey: TabKey;
  icon?: ComponentType<SvgIcon>;
  selected: boolean;
  disabled?: boolean;
  onNavigate?: () => void;
  radius?: "rounded" | "default";
  size?: "small" | "large";
};

const HomeNavItems = ({
  itemKey,
  icon: Icon,
  selected,
  variant,
  iconPosition,
  disabled = false,
  radius,
  size,
  onNavigate,
}: HomeNavItemsProps) => {
  const href = getNavLink(itemKey);
  if (!href) return null;

  return (
    <Link
      href={href}
      className={homeNavItem({ variant, iconPosition, radius, disabled, size })}
      data-selected={selected || undefined}
      aria-current={selected ? "page" : undefined}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      onClick={(e) => {
        if (disabled) {
          e.preventDefault();
          return;
        }
        onNavigate?.();
      }}
    >
      {Icon && <Icon width={20} height={20} className="shrink-0" aria-hidden />}
      <span>{AllTab[itemKey].label}</span>
    </Link>
  );
};

export default HomeNavItems;