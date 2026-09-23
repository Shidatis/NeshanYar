'use client'
import { IconInfoCircle, IconSettings } from "icons";
import { Sidebar, SidebarNavItem } from "st/components/Navigation";
import { adminNavConfig } from "st/constants/Sidebar";
import { TabKey } from "st/constants/tabular";

const footerKeys = [
    { key: "settings" as TabKey, icon: IconSettings },
    { key: "help" as TabKey, icon: IconInfoCircle },
  ];

const DashboardFooter = (collapsed: boolean, selectedKey: TabKey)=>{
    return (
        <ul className="flex flex-col gap-12x p-16x border-t border-border-subtle border-dashed">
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
        </ul>
    );
}

const DashboardSidebar = () => {
    const selectedKey: TabKey = "dashboard";
    return (
        <Sidebar items={adminNavConfig} footer={(collapsed) => (
            DashboardFooter(collapsed, selectedKey)
          )} selectedKey="dashboard" />
    );
}

export default DashboardSidebar;