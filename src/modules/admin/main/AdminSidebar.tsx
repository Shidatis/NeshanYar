"use client";
import { usePathname } from "next/navigation";
import { Sidebar } from "st/components/Navigation";
import { adminNavConfig } from "st/constants/Sidebar";
import { getSelectedNavKey } from "st/utils/navigation";
import DashboardSwitchNavItem from "src/modules/dashboard/main/DashboardSwitchNavItem";
import LogoutNavButton from "@/modules/dashboard/main/LogoutNavButton";

const AdminFooter = (collapsed: boolean) => (
  <ul className="gap-12x border-border-subtle p-12x lg:p-16x flex flex-col border-t border-dashed">
    <li>
      <DashboardSwitchNavItem collapsed={collapsed} />
    </li>
    <li>
      <LogoutNavButton collapsed={collapsed} />
    </li>
  </ul>
);

const AdminSidebar = () => {
  const pathname = usePathname();
  const selectedKey = getSelectedNavKey(pathname, adminNavConfig);
  return (
    <Sidebar
      items={adminNavConfig}
      footer={AdminFooter}
      selectedKey={selectedKey}
    />
  );
};

export default AdminSidebar;
