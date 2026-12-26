"use client";
import { filterReportAssistantNav } from "@/modules/dashboard/subscription/filterReportAssistantNav";
import { useReportAssistantAccess } from "@/modules/dashboard/subscription/useReportAssistantAccess";
import { IconSettings } from "icons";
import { usePathname } from "next/navigation";
import { Sidebar, SidebarNavItem } from "st/components/Navigation";
import { type NavItemConfig, UserNavConfig } from "st/constants/Sidebar";
import { TabKey } from "st/constants/tabular";
import { getSelectedNavKey } from "st/utils/navigation";
import LogoutNavButton from "./LogoutNavButton";
import PanelSwitchCombo from "./PanelSwitchCombo";

const SETTINGS_NAV: NavItemConfig = { key: "settings", icon: IconSettings };

const DashboardFooter = (collapsed: boolean, selectedKey: TabKey) => {
  return (
    <ul className="gap-12x border-border-subtle flex flex-col border-t border-dashed p-8x lg:p-12x">
      <li>
        <SidebarNavItem
          itemKey="settings"
          icon={IconSettings}
          selected={selectedKey === "settings"}
          collapsed={collapsed}
        />
      </li>
      <li>
        <LogoutNavButton collapsed={collapsed} />
      </li>
    </ul>
  );
};

const DashboardSidebar = ({ items }: { items?: NavItemConfig[] }) => {
  const pathname = usePathname();
  const { canAccess } = useReportAssistantAccess();
  const navItems = filterReportAssistantNav(items ?? UserNavConfig, canAccess);
  const selectedKey = getSelectedNavKey(
    pathname,
    [...navItems, SETTINGS_NAV],
  );

  return (
    <Sidebar
      items={navItems}
      top={(collapsed) => (
        <PanelSwitchCombo collapsed={collapsed} placement="bottom" />
      )}
      footer={
        items
          ? (collapsed) => (
              <div className="gap-12x border-border-subtle flex flex-col border-t border-dashed p-8x lg:p-12x">
                <SidebarNavItem
                  itemKey="settings"
                  icon={IconSettings}
                  selected={selectedKey === "settings"}
                  collapsed={collapsed}
                />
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
