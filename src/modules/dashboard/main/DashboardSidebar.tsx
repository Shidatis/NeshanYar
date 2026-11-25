"use client";
import { DESIGN_STUDIO_DESKTOP_MEDIA } from "@/modules/dashboard/sketch/designStudioAccess";
import { IconSettings } from "icons";
import { usePathname } from "next/navigation";
import { Sidebar, SidebarNavItem } from "st/components/Navigation";
import {
  type NavItemConfig,
  UserNavConfig,
  UserSupportNavConfig,
} from "st/constants/Sidebar";
import { TabKey } from "st/constants/tabular";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import { getSelectedNavKey } from "st/utils/navigation";
import DashboardSwitchNavItem from "./DashboardSwitchNavItem";
import LogoutNavButton from "./LogoutNavButton";

const withoutDesignStudio = (items: NavItemConfig[]) =>
  items.filter((item) => item.key !== "design");

const footerItems: NavItemConfig[] = [
  { key: "settings", icon: IconSettings },
  ...UserSupportNavConfig,
];

const DashboardFooter = (collapsed: boolean, selectedKey: TabKey) => {
  return (
    <ul className="gap-12x border-border-subtle p-12x lg:p-16x flex flex-col border-t border-dashed">
      {footerItems.map(({ key, icon }) => (
        <li key={key}>
          <SidebarNavItem
            itemKey={key}
            icon={icon}
            selected={key === selectedKey}
            collapsed={collapsed}
          />
        </li>
      ))}
      <li>
        <DashboardSwitchNavItem collapsed={collapsed} />
      </li>
      <li>
        <LogoutNavButton collapsed={collapsed} />
      </li>
    </ul>
  );
};

const DashboardSidebar = ({ items }: { items?: NavItemConfig[] }) => {
  const pathname = usePathname();
  const isDesktop = useMediaQuery(DESIGN_STUDIO_DESKTOP_MEDIA);
  const returnItem = items?.find(({ key }) => key === "switchToUser");
  const baseNavItems =
    items?.filter((item) => item !== returnItem) ?? UserNavConfig;
  const navItems = isDesktop ? baseNavItems : withoutDesignStudio(baseNavItems);
  const selectedKey = getSelectedNavKey(
    pathname,
    items ?? [...navItems, ...footerItems],
  );
  return (
    <Sidebar
      items={navItems}
      footer={
        items
          ? (collapsed) => (
              <div className="gap-12x border-border-subtle p-12x lg:p-16x flex flex-col border-t border-dashed">
                {returnItem && (
                  <SidebarNavItem
                    itemKey={returnItem.key}
                    icon={returnItem.icon}
                    selected={false}
                    collapsed={collapsed}
                  />
                )}
                <LogoutNavButton collapsed={collapsed} />
              </div>
            )
          : (collapsed) => DashboardFooter(collapsed, selectedKey)
      }
      selectedKey={selectedKey}
    />
  );
};

export default DashboardSidebar;
