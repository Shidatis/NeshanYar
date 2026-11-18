"use client";

import { IconClose, IconLogout } from "icons";
import { usePathname } from "next/navigation";
import Button from "st/components/Button";
import { LeftSheet } from "st/components/Modal";
import { SidebarNavGroup, SidebarNavItem } from "st/components/Navigation";
import { sidebarNavItem } from "st/components/Navigation/sidebar/styles";
import { type NavItemConfig, UserNavConfig } from "st/constants/Sidebar";
import { getSelectedNavKey } from "st/utils/navigation";
import { cn } from "st/utils/utils";
import { logout } from "./AccountMenu";
import DashboardSwitchNavItem from "./DashboardSwitchNavItem";

type MobileNavDrawerProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** Defaults to the user dashboard menu. */
  items?: NavItemConfig[];
};

const MobileNavDrawer = ({
  isOpen,
  onOpenChange,
  items = UserNavConfig,
}: MobileNavDrawerProps) => {
  const pathname = usePathname();
  const selectedKey = getSelectedNavKey(pathname, items);

  return (
    <LeftSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable
      modalName="منوی اصلی"
      modalClassName="bg-surface-defaultWhite max-w-[min(85%,320px)]"
    >
      <div className="gap-16x flex h-full flex-col">
        <div className="gap-8x flex items-center justify-between">
          <div className="gap-2x flex flex-col">
            <h6 className="heading-b6">تابلویار</h6>
            <p className="body-xs text-font-neutral">مسیر روشن کسب و کار شما</p>
          </div>
          <Button
            iconLeft={<IconClose />}
            color="ghost"
            shape="rounded"
            aria-label="بستن منو"
            onPress={() => onOpenChange(false)}
          />
        </div>
        <nav
          aria-label="منوی سایدبار"
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <ul className="gap-12x flex flex-col">
            {items.map((item) => (
              <li key={item.key}>
                {item.children?.length ? (
                  <SidebarNavGroup
                    item={item}
                    selectedKey={selectedKey}
                    collapsed={false}
                    onNavigate={() => onOpenChange(false)}
                  />
                ) : (
                  <SidebarNavItem
                    itemKey={item.key}
                    icon={item.icon}
                    selected={item.key === selectedKey}
                    collapsed={false}
                    onNavigate={() => onOpenChange(false)}
                  />
                )}
              </li>
            ))}
            <li>
              <DashboardSwitchNavItem
                collapsed={false}
                onNavigate={() => onOpenChange(false)}
              />
            </li>
          </ul>
        </nav>
        <button
          type="button"
          className={cn(
            sidebarNavItem({ collapsed: false }),
            "text-font-error hover:bg-surface-errorSubtle hover:text-font-error",
          )}
          onClick={() => {
            onOpenChange(false);
            void logout();
          }}
        >
          <IconLogout width={20} height={20} className="shrink-0" color="" aria-hidden />
          <span className="truncate">خروج از حساب</span>
        </button>
      </div>
    </LeftSheet>
  );
};

export default MobileNavDrawer;
