"use client";
import DashboardHeader from "@/modules/dashboard/main/DashboardHeader";
import { adminNavConfig } from "st/constants/Sidebar";

const AdminHeader = () => (
  <DashboardHeader
    navItems={adminNavConfig}
    showSearch={false}
    showWorkspace={false}
    showNotifications={false}
  />
);

export default AdminHeader;
