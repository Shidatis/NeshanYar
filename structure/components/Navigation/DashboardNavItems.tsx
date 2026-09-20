"use client";

import Link from "next/link";
import type { ComponentType } from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { AllTab, type TabKey } from "st/constants/tabular";
import { cn } from "st/utils/utils";
import { getNavLink } from "st/utils/navigation";
import type { SvgIcon } from "st/icons/icon.types";

export const dashboardNavItem = tv({
  base: "body-base flex w-full cursor-pointer items-center text-start outline-none transition-colors duration-300 ease-in-out",
  variants: {
    variant: {
      root: "p-12x border-r-2 border-transparent data-[selected=true]:border-r-2",
      rootFull:
        "p-12x rounded-8r border border-transparent hover:border-border-brand hover:bg-surface-brandSubtle hover:text-font-brand data-[selected=true]:border-border-brand data-[selected=true]:bg-surface-brandSubtle data-[selected=true]:text-font-brand",
      sub: "p-8x pr-16x text-font-default!",
    },
    tone: {
      default:
        "text-font-neutral hover:border-border-brand hover:text-font-brand data-[selected=true]:bg-surface-brandSubtle data-[selected=true]:text-font-brand data-[selected=true]:border-border-brand",
      danger:
        "text-font-error hover:border-border-error hover:bg-surface-errorSubtle hover:text-font-error data-[selected=true]:bg-background-errorLight data-[selected=true]:font-medium",
    },
    collapsed: {
      true: "",
      false: "",
    },
    disabled: {
      true: "pointer-events-none cursor-not-allowed opacity-40",
      false: "",
    },
  },
  compoundVariants: [
    {
      variant: ["root", "rootFull"],
      collapsed: true,
      class: "md:max-lg:justify-center md:max-lg:px-8x",
    },
  ],
  defaultVariants: {
    variant: "root",
    tone: "default",
    collapsed: false,
    disabled: false,
  },
});

export type DashboardNavItemVariants = VariantProps<typeof dashboardNavItem>;
export type DashboardNavItemVariant = NonNullable<DashboardNavItemVariants["variant"]>;
export type DashboardNavItemTone = NonNullable<DashboardNavItemVariants["tone"]>;

/** برای دکمه‌ی هدر گروه و جاهای دیگر که Link نیستند */
export const getDashboardNavItemClassName = (opts?: DashboardNavItemVariants) => dashboardNavItem(opts);

/* ---------- لیبل (آیکن + متن) ---------- */

type DashboardNavLabelProps = {
  itemKey: TabKey;
  icon?: ComponentType<SvgIcon>;
  collapsed?: boolean;
};

export const DashboardNavLabel = ({ itemKey, icon: Icon, collapsed }: DashboardNavLabelProps) => {
  const label = (
    <span className={cn(collapsed && "md:max-lg:hidden")}>
      {AllTab[itemKey].label}
    </span>
  );

  if (!Icon) return label;

  return (
    <span className="gap-8x flex items-center">
      <Icon width={20} height={20} className="shrink-0" aria-hidden />
      {label}
    </span>
  );
};

/* ---------- آیتم لینک ---------- */

type DashboardNavItemProps = DashboardNavLabelProps &
  Pick<DashboardNavItemVariants, "variant" | "tone"> & {
    selected: boolean;
    disabled?: boolean;
    onNavigate?: () => void;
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
}: DashboardNavItemProps) => {
  const href = getNavLink(itemKey);
  if (!href) return null;

  return (
    <Link
      href={href}
      className={dashboardNavItem({ variant, tone, collapsed, disabled })}
      data-selected={selected || undefined}
      aria-current={selected ? "page" : undefined}
      aria-disabled={disabled || undefined}
      aria-label={AllTab[itemKey].label}
      tabIndex={disabled ? -1 : undefined}
      onClick={(e) => {
        if (disabled) {
          e.preventDefault();
          return;
        }
        onNavigate?.();
      }}
    >
      <DashboardNavLabel itemKey={itemKey} icon={icon} collapsed={collapsed} />
    </Link>
  );
};

export default DashboardNavItem;