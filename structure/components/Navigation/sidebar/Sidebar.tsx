"use client";

import { useState, type ReactNode } from "react";
import { IconAltArrowLeft, IconAltArrowRight } from "icons";
import { cn } from "st/utils/utils";
import { type TabKey } from "st/constants/tabular";
import type { NavItemConfig } from "st/constants/Sidebar";
import Button from "st/components/Button";
import { useSidebarStore } from "st/store/sidebar";
import SidebarNavGroup from "./NavGroup";
import SidebarNavItem from "./NavItem";

type SidebarProps = {
  items: NavItemConfig[];
  selectedKey: TabKey;
  /** محتوای فوتر؛ collapsed را می‌گیرد تا خودش را جمع کند */
  footer?: (collapsed: boolean) => ReactNode;
  className?: string;
};

const Sidebar = ({
  items,
  selectedKey,
  footer,
  className,
}: SidebarProps) => {
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleCollapsed = useSidebarStore((s) => s.toggleCollapsed);
  const [fading, setFading] = useState(false);

  const toggle = () => {
    setFading(true);
    setTimeout(() => {
      toggleCollapsed();
      setFading(false);
    }, 150);
  };

  return (
    <aside
      className={cn(
        "hidden h-full shrink-0 flex-col overflow-hidden border-e border-border-subtle bg-surface-defaultWhite transition-[width] duration-700 ease-in-out md:flex sticky top-0",
        collapsed ? "w-20" : "w-56 lg:w-68",
        className,
      )}
      data-collapsed={collapsed || undefined}
    >
      <header
        className={cn(
          "border-border-subtle flex shrink-0 items-center overflow-hidden border-b border-dashed",
          "gap-8x px-12x pt-20x pb-16x lg:gap-12x lg:px-16x lg:pt-32x lg:pb-20x",
          "transition-opacity duration-300 ease-in-out",
          collapsed ? "flex-col justify-center" : "flex-row justify-between",
          fading ? "opacity-0" : "opacity-100",
        )}
      >
        <div className="gap-4x flex min-w-0 flex-row items-center">
          <h2 className="heading-b4 lg:heading-b2 shrink-0">لوگو</h2>
          <div
            className={cn(
              "gap-2x flex flex-col overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-900 ease-in-out",
              collapsed
                ? "max-w-0 opacity-0"
                : "max-w-32 opacity-100 lg:max-w-48",
            )}
          >
            <h6 className="heading-b6 text-font-default truncate">
              عنوان برند
            </h6>
            <p className="body-xs text-font-default! truncate">
              مسیر روشن کسب و کار شما
            </p>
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

      <nav
        aria-label="ناوبری"
        className="no-scrollbar min-h-0 flex-1 overflow-y-auto"
      >
        <ul className="gap-12x p-12x lg:p-16x flex flex-col">
          {items.map((item) => (
            <li key={item.key}>
              {item.children?.length ? (
                <SidebarNavGroup
                  item={item}
                  selectedKey={selectedKey}
                  collapsed={collapsed}
                />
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
