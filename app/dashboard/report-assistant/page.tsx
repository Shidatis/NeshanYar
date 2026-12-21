import ReportAssistant from "@/modules/dashboard/report-assistant/ReportAssistant";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "دستیار هوش مصنوعی گزارش",
};

const page = () => {
  return <ReportAssistant />;
};

export default page;
