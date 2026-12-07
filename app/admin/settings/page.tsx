import AdminSettings from "@/modules/admin/settings/AdminSettings";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminSettings.label,
};

export default function AdminSettingsPage() {
  return <AdminSettings />;
}
