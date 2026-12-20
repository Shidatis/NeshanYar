"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { IconAltArrowDown } from "icons";
import { cn } from "st/utils/utils";
import { type TabKey } from "st/constants/tabular";
import { getNavLink } from "st/utils/navigation";

export type NavGroupProps = {
  childKeys: TabKey[];
  selectedKey: TabKey;
  expanded: boolean;
  collapsed?: boolean;
  disabled?: boolean;
  onToggle: () => void;
  onExpand: () => void;
  onNavigate?: () => void;
  /** محتوای دکمه‌ی اصلی (آیکن + لیبل) */
  label: ReactNode;
  /** کلاس ردیف هدر گروه */
  rowClassName?: string;
  /** کلاس دکمه‌ی ناوبری به اولین فرزند */
  triggerClassName?: string;
  /** کلاس دکمه‌ی باز/بسته */
  toggleClassName?: string;
  /** کلاس پنل انیمیشنی زیرمنو */
  panelClassName?: string;
  /** کلاس <ul> زیرمنو */
  listClassName?: string;
  /** وقتی جمع شده، دکمه‌ی فلش مخفی شود */
  hideToggleWhenCollapsed?: boolean;
  /** aria-label دکمه‌ی اصلی (مثلاً وقتی فقط آیکن دیده می‌شود) */
  triggerAriaLabel?: string;
  /** title دکمه‌ی اصلی (مثلاً در حالت جمع‌شده) */
  triggerTitle?: string;
  /** رندر هر فرزند زیرمنو */
  renderChild: (childKey: TabKey, selected: boolean) => ReactNode;
};

/**
 * پوسته‌ی رفتاری گروه ناوبری (باز/بسته، رفتن به اولین فرزند، inert).
 * ظاهر از بیرون با className / label / renderChild تزریق می‌شود.
 */
const NavGroup = ({
  childKeys,
  selectedKey,
  expanded,
  collapsed = false,
  disabled = false,
  onToggle,
  onExpand,
  onNavigate,
  label,
  rowClassName,
  triggerClassName,
  toggleClassName,
  panelClassName,
  listClassName,
  hideToggleWhenCollapsed = false,
  triggerAriaLabel,
  triggerTitle,
  renderChild,
}: NavGroupProps) => {
  const router = useRouter();
  const isActive = childKeys.includes(selectedKey);
  const firstLink = childKeys.length ? getNavLink(childKeys[0]) : null;
  const showToggle = !(hideToggleWhenCollapsed && collapsed);

  const handleTriggerClick = () => {
    if (!collapsed) {
      onToggle();
      return;
    }

    onExpand();
    if (firstLink) {
      router.push(firstLink);
      onNavigate?.();
    }
  };

  return (
    <>
      <div
        className={cn(rowClassName, "justify-between p-0")}
        data-selected={isActive || undefined}
      >
        <button
          type="button"
          className={cn(
            "flex min-w-0 flex-1 items-center text-start outline-none cursor-pointer",
            triggerClassName,
          )}
          disabled={disabled}
          aria-label={triggerAriaLabel}
          title={triggerTitle}
          aria-expanded={collapsed ? undefined : expanded}
          onClick={handleTriggerClick}
        >
          {label}
        </button>

        {showToggle && (
          <button
            type="button"
            className={cn("shrink-0 outline-none cursor-pointer", toggleClassName)}
            disabled={disabled}
            aria-expanded={expanded}
            aria-label={expanded ? "بستن زیرمنو" : "باز کردن زیرمنو"}
            onClick={onToggle}
          >
            <IconAltArrowDown
              width={20}
              height={20}
              aria-hidden
              className={cn(
                "shrink-0 transition-transform duration-300 ease-in-out motion-reduce:transition-none",
                expanded && "rotate-180",
              )}
            />
          </button>
        )}
      </div>

      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          panelClassName,
        )}
        inert={!expanded}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className={cn("flex w-full flex-col", listClassName)}>
            {childKeys.map((childKey) => (
              <li key={childKey} className="w-full">
                {renderChild(childKey, childKey === selectedKey)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default NavGroup;
