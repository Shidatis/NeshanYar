"use client";
import { IconInfoCircle, IconSettings } from "icons";
import { usePathname } from "next/navigation";
import { Sidebar, SidebarNavItem } from "st/components/Navigation";
import { UserNavConfig } from "st/constants/Sidebar";
import { TabKey } from "st/constants/tabular";
import { getSelectedNavKey } from "st/utils/navigation";
import DashboardSwitchNavItem from "./DashboardSwitchNavItem";

const footerKeys = [
  { key: "settings" as TabKey, icon: IconSettings },
  { key: "help" as TabKey, icon: IconInfoCircle },
];

const DashboardFooter = (collapsed: boolean, selectedKey: TabKey) => {
  return (
    <ul className="gap-12x border-border-subtle p-12x lg:p-16x flex flex-col border-t border-dashed">
      {footerKeys.map(({ key, icon }) => (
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
    </ul>
  );
};

const DashboardSidebar = () => {
  const pathname = usePathname();
  const selectedKey = getSelectedNavKey(pathname, UserNavConfig);
  return (
    <Sidebar
      items={UserNavConfig}
      footer={(collapsed) => DashboardFooter(collapsed, selectedKey)}
      selectedKey={selectedKey}
    />
  );
};

export default DashboardSidebar;
