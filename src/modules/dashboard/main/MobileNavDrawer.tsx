"use client";

import { IconClose } from "icons";
import { usePathname } from "next/navigation";
import Button from "st/components/Button";
import { LeftSheet } from "st/components/Modal";
import { SidebarNavGroup, SidebarNavItem } from "st/components/Navigation";
import {
  type NavItemConfig,
  UserNavConfig,
  UserSupportNavConfig,
} from "st/constants/Sidebar";
import { getSelectedNavKey } from "st/utils/navigation";
import DashboardSwitchNavItem from "./DashboardSwitchNavItem";
import LogoutNavButton from "./LogoutNavButton";

type MobileNavDrawerProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** Defaults to the user dashboard menu. */
  items?: NavItemConfig[];
};

const userMobileNavItems = [...UserNavConfig, ...UserSupportNavConfig];

/** Design Studio is desktop-only; keep it out of the phone drawer. */
const withoutDesignStudio = (items: NavItemConfig[]) =>
  items.filter((item) => item.key !== "design");

const MobileNavDrawer = ({
  isOpen,
  onOpenChange,
  items = userMobileNavItems,
}: MobileNavDrawerProps) => {
  const pathname = usePathname();
  const mobileItems = withoutDesignStudio(items);
  const selectedKey = getSelectedNavKey(pathname, mobileItems);
  const returnItem = mobileItems.find(({ key }) => key === "switchToUser");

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
            {mobileItems.filter((item) => item !== returnItem).map((item) => (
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
        <div className="gap-8x flex shrink-0 flex-col">
          {returnItem && (
            <SidebarNavItem
              itemKey={returnItem.key}
              icon={returnItem.icon}
              selected={false}
              collapsed={false}
              onNavigate={() => onOpenChange(false)}
            />
          )}
          <LogoutNavButton onPress={() => onOpenChange(false)} />
        </div>
      </div>
    </LeftSheet>
  );
};

export default MobileNavDrawer;
