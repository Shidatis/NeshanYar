"use client";
import { usePathname } from "next/navigation";
import { IconSettings } from "icons";
import { Sidebar, SidebarNavItem } from "st/components/Navigation";
import { adminNavConfig } from "st/constants/Sidebar";
import { AllTab } from "st/constants/tabular";
import { getSelectedNavKey, isPathActive } from "st/utils/navigation";
import LogoutNavButton from "@/modules/dashboard/main/LogoutNavButton";
import PanelSwitchCombo from "@/modules/dashboard/main/PanelSwitchCombo";

const AdminFooter = (collapsed: boolean, isSettingsSelected: boolean) => (
  <ul className="gap-12x border-border-subtle p-12x lg:p-16x flex flex-col border-t border-dashed">
    <li>
      <PanelSwitchCombo collapsed={collapsed} />
    </li>
    <li>
      <SidebarNavItem
        itemKey="adminSettings"
        icon={IconSettings}
        selected={isSettingsSelected}
        collapsed={collapsed}
      />
    </li>
    <li>
      <LogoutNavButton collapsed={collapsed} />
    </li>
  </ul>
);

const AdminSidebar = () => {
  const pathname = usePathname();
  const isSettingsSelected = isPathActive(pathname, AllTab.adminSettings.link);
  const selectedKey = isSettingsSelected
    ? "adminSettings"
    : getSelectedNavKey(pathname, adminNavConfig);

  return (
    <Sidebar
      items={adminNavConfig}
      footer={(collapsed) => AdminFooter(collapsed, isSettingsSelected)}
      selectedKey={selectedKey}
    />
  );
};

export default AdminSidebar;
