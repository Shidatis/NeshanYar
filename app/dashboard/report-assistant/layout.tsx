import ReportAssistantGuard from "@/modules/dashboard/report-assistant/ReportAssistantGuard";
import type { PropsWithChildren } from "react";

export default function ReportAssistantLayout({
  children,
}: PropsWithChildren) {
  return <ReportAssistantGuard>{children}</ReportAssistantGuard>;
}
