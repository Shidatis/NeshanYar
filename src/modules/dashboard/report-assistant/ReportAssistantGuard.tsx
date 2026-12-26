"use client";

import { useReportAssistantAccess } from "@/modules/dashboard/subscription/useReportAssistantAccess";
import { useRouter } from "next/navigation";
import { useEffect, type PropsWithChildren } from "react";
import TruckLoader from "st/components/TruckLoader";
import { AllTab } from "st/constants/tabular";

const ReportAssistantGuard = ({ children }: PropsWithChildren) => {
  const router = useRouter();
  const { canAccess, isReady } = useReportAssistantAccess();

  useEffect(() => {
    if (!isReady || canAccess) return;
    router.replace(AllTab.dashboard.link);
  }, [canAccess, isReady, router]);

  if (!isReady || !canAccess) {
    return <TruckLoader fullPage />;
  }

  return children;
};

export default ReportAssistantGuard;
