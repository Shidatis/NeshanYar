import Settings from "@/modules/dashboard/settings/Settings";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.settings.label,
};

export default function SettingsPage() {
  return <Settings />;
}
