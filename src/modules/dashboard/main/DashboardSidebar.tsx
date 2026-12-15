"use client";
import { usePathname } from "next/navigation";
import { Sidebar, SidebarNavItem } from "st/components/Navigation";
import {
  type NavItemConfig,
  UserNavConfig,
  UserSupportNavConfig,
} from "st/constants/Sidebar";
import { TabKey } from "st/constants/tabular";
import { getSelectedNavKey } from "st/utils/navigation";
import LogoutNavButton from "./LogoutNavButton";
import PanelSwitchCombo from "./PanelSwitchCombo";

const DashboardFooter = (collapsed: boolean, selectedKey: TabKey) => {
  return (
    <ul className="gap-12x border-border-subtle flex flex-col border-t border-dashed p-8x lg:p-12x">
      <li>
        <PanelSwitchCombo collapsed={collapsed} />
      </li>
      {UserSupportNavConfig.map(({ key, icon }) => (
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
        <LogoutNavButton collapsed={collapsed} />
      </li>
    </ul>
  );
};

const DashboardSidebar = ({ items }: { items?: NavItemConfig[] }) => {
  const pathname = usePathname();
  const navItems = items ?? UserNavConfig;
  const selectedKey = getSelectedNavKey(
    pathname,
    items ? navItems : [...navItems, ...UserSupportNavConfig],
  );

  return (
    <Sidebar
      items={navItems}
      footer={
        items
          ? (collapsed) => (
              <div className="gap-12x border-border-subtle flex flex-col border-t border-dashed p-8x lg:p-12x">
                <PanelSwitchCombo collapsed={collapsed} />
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
