"use client";
import { usePathname } from "next/navigation";
import { Sidebar } from "st/components/Navigation";
import { adminNavConfig } from "st/constants/Sidebar";
import { getSelectedNavKey } from "st/utils/navigation";

const AdminSidebar = () => {
  const pathname = usePathname();
  const selectedKey = getSelectedNavKey(pathname, adminNavConfig);
  return <Sidebar items={adminNavConfig} selectedKey={selectedKey} />;
};

export default AdminSidebar;
