"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { IconAltArrowLeft, IconAltArrowRight } from "icons";
import { cn } from "st/utils/utils";
import { AllTab, type TabKey } from "st/constants/tabular";
import type { NavItemConfig } from "st/constants/Sidebar";
import Button from "st/components/Button";
import { useSidebarStore } from "st/store/sidebar";
import SidebarNavGroup from "./NavGroup";
import SidebarNavItem from "./NavItem";
import Image from "next/image";

type SidebarProps = {
  items: NavItemConfig[];
  selectedKey: TabKey;
  /** محتوای فوتر؛ collapsed را می‌گیرد تا خودش را جمع کند */
  footer?: (collapsed: boolean) => ReactNode;
  className?: string;
};

const Sidebar = ({ items, selectedKey, footer, className }: SidebarProps) => {
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleCollapsed = useSidebarStore((s) => s.toggleCollapsed);

  return (
    <aside
      className={cn(
        "border-border-subtle from-surface-defaultWhite to-surface-brandSubtle sticky top-0 hidden h-full shrink-0 flex-col overflow-hidden border-e bg-linear-to-b from-40% transition-[width] duration-300 ease-in-out motion-reduce:transition-none md:flex",
        collapsed ? "w-20" : "w-56 lg:w-68",
        className,
      )}
      data-collapsed={collapsed || undefined}
    >
      <header
        className={cn(
          "border-border-subtle flex shrink-0 items-center overflow-hidden border-b border-dashed",
          "gap-8x px-12x pt-20x pb-16x lg:gap-12x lg:px-16x lg:pt-32x lg:pb-20x",
          collapsed ? "flex-col justify-center" : "flex-row justify-between",
        )}
      >
        <Link
          href={AllTab.home.link}
          className="gap-4x flex min-w-0 flex-row items-center"
        >
          <Image
            src="/images/Logotype.svg"
            alt="لوگو تابلویار"
            width={80}
            height={40}
            className="aspect-[2/1] h-7 w-auto"
          />
        </Link>
        <Button
          onPress={toggleCollapsed}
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
