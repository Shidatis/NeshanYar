"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { AllTab, type TabKey } from "st/constants/tabular";
import { getNavLink } from "st/utils/navigation";

export type NavItemProps = {
  itemKey: TabKey;
  selected: boolean;
  disabled?: boolean;
  onNavigate?: () => void;
  className?: string;
  children: ReactNode;
  /** اگر ندهی از AllTab گرفته می‌شود */
  ariaLabel?: string;
  title?: string;
};

/**
 * پوسته‌ی رفتاری آیتم ناوبری (لینک + selected/disabled/onNavigate).
 * ظاهر از بیرون با className / children تزریق می‌شود.
 */
const NavItem = ({
  itemKey,
  selected,
  disabled = false,
  onNavigate,
  className,
  children,
  ariaLabel,
  title,
}: NavItemProps) => {
  const href = getNavLink(itemKey);
  if (!href) return null;

  const label = ariaLabel ?? AllTab[itemKey].label;

  return (
    <Link
      href={href}
      className={className}
      data-selected={selected || undefined}
      aria-current={selected ? "page" : undefined}
      aria-disabled={disabled || undefined}
      aria-label={label}
      title={title}
      tabIndex={disabled ? -1 : undefined}
      onClick={(e) => {
        if (disabled) {
          e.preventDefault();
          return;
        }
        onNavigate?.();
      }}
    >
      {children}
    </Link>
  );
};

export default NavItem;
