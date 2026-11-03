"use client";
import DashboardHeader from "@/modules/dashboard/main/DashboardHeader";
import { adminNavConfig } from "st/constants/Sidebar";

/** Shared dashboard header with the admin menu; workspace, search and notifications are user-only. */
const AdminHeader = () => (
  <DashboardHeader
    navItems={adminNavConfig}
    showSearch={false}
    showWorkspace={false}
    showNotifications={false}
  />
);

export default AdminHeader;
