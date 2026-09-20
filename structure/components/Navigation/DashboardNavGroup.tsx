"use client";

import { useRouter } from "next/navigation";
import type { ComponentType } from "react";
import { IconAltArrowDown } from "icons";
import { cn } from "st/utils/utils";
import { type TabKey } from "st/constants/tabular";
import { getNavLink } from "st/utils/navigation";
import type { SvgIcon } from "st/icons/icon.types";
import DashboardNavItem, { DashboardNavLabel, dashboardNavItem, type DashboardNavItemVariants } from "./DashboardNavItems";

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
  onToggle,
  onExpand,
  onNavigate,
}: DashboardNavGroupProps) => {
  const router = useRouter();
  const isActive = childKeys.includes(selectedKey);
  const firstLink = childKeys.length ? getNavLink(childKeys[0]) : null;

  const goToFirstChild = () => {
    onExpand();
    if (firstLink) {
      router.push(firstLink);
      onNavigate?.();
    }
  };

  const rowClassName = dashboardNavItem({ variant: "root", tone, collapsed, disabled });

  return (
    <>
      {/* ردیف: ظاهر را خودش دارد و دو دکمه‌ی هم‌سطح داخلش است */}
      <div
        className={cn(rowClassName, "justify-between p-0")}
        data-selected={isActive || undefined}
      >
        <button
          type="button"
          className="p-12x flex flex-1 items-center text-start outline-none"
          disabled={disabled}
          onClick={goToFirstChild}
        >
          <DashboardNavLabel itemKey={itemKey} icon={icon} collapsed={collapsed} />
        </button>

        <button
          type="button"
          className={cn("p-12x outline-none", collapsed && "md:max-lg:hidden")}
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
              "shrink-0 transition-transform duration-700",
              expanded && "rotate-180",
            )}
          />
        </button>
      </div>

      {/* زیرمنوی انیمیشنی */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-700 ease-in-out",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          collapsed && "md:max-lg:hidden",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="bg-background-default gap-8x p-8x flex w-full flex-col">
            {childKeys.map((childKey) => (
              <li key={childKey} className="w-full">
                <DashboardNavItem
                  itemKey={childKey}
                  variant="sub"
                  selected={childKey === selectedKey}
                  onNavigate={onNavigate}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default DashboardNavGroup;