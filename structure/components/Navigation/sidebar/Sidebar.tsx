"use client";

import { useState, type ReactNode } from "react";
import { IconAltArrowLeft, IconAltArrowRight } from "icons";
import { cn } from "st/utils/utils";
import { type TabKey } from "st/constants/tabular";
import type { NavItemConfig } from "st/constants/Sidebar";
import Button from "st/components/Button";
import SidebarNavGroup from "./NavGroup";
import SidebarNavItem from "./NavItem";

type SidebarProps = {
  items: NavItemConfig[];
  selectedKey: TabKey;
  /** لوگو یا عنوان کنار دکمه‌ی جمع‌شدن (فقط وقتی باز است دیده می‌شود) */
  /** محتوای فوتر؛ collapsed را می‌گیرد تا خودش را جمع کند */
  footer?: (collapsed: boolean) => ReactNode;
  defaultCollapsed?: boolean;
  className?: string;
};

const Sidebar = ({
  items,
  selectedKey,
  footer,
  defaultCollapsed = false,
  className,
}: SidebarProps) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [fading, setFading] = useState(false);

  const toggle = () => {
    setFading(true);
    setTimeout(() => {
      setCollapsed((c) => !c);
      setFading(false);
    }, 150);
  };

  return (
    <aside
      className={cn(
        "hidden md:flex shrink-0 h-200 flex-col border-e bg-surface-defaultWhite border-border-subtle transition-[width] duration-700 ease-in-out overflow-hidden",
        collapsed ? "w-20" : "w-73",
        className,
      )}
      data-collapsed={collapsed || undefined}
    >
      <header
        className={cn(
          "flex shrink-0 items-center gap-16x overflow-hidden border-b border-dashed border-border-subtle px-16x pb-20x pt-32x",
          "transition-opacity duration-300 ease-in-out",
          collapsed ? "flex-col justify-center" : "flex-row justify-between",
          fading ? "opacity-0" : "opacity-100",
        )}
      >
        <div className="flex flex-row items-center gap-8x">
          <h2 className="heading-b2">لوگو</h2>
          <div
            className={cn(
              "flex flex-col gap-2x overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-900 ease-in-out",
              collapsed ? "max-w-0 opacity-0" : "max-w-48 opacity-100",
            )}
          >
            <h6 className="heading-b6 text-font-default">عنوان برند</h6>
            <p className="body-xs text-font-default!">مسیر روشن کسب و کار شما</p>
          </div>
        </div>
        <Button
          onPress={toggle}
          iconOnly
          icon={collapsed ? <IconAltArrowLeft /> : <IconAltArrowRight />}
          className="shrink-0"
          size="sm"
        />
      </header>

      <nav aria-label="ناوبری" className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <ul className="flex flex-col gap-12x p-16x">
          {items.map((item) => (
            <li key={item.key}>
              {item.children?.length ? (
                <SidebarNavGroup item={item} selectedKey={selectedKey} collapsed={collapsed} />
              ) : (
                <SidebarNavItem
                  itemKey={item.key}
                  icon={item.icon}
                  selected={item.key === selectedKey}
                  collapsed={collapsed}
                />
              )}
            </li>
          ))}
        </ul>
      </nav>

      {footer && <footer className="shrink-0">{footer(collapsed)}</footer>}
    </aside>
  );
};

export default Sidebar;
