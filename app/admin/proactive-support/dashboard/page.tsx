import ProactiveDashboard from "@/modules/admin/proactive-support/ProactiveDashboard";
import type { Metadata } from "next";
import { AllTab } from "st/constants/tabular";

export const metadata: Metadata = {
  title: AllTab.adminProactiveSupport.label,
};

const page = () => {
  return <ProactiveDashboard />;
};

export default page;
