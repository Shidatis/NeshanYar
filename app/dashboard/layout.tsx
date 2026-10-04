import DashboardHeader from "@/modules/dashboard/main/DashboardHeader";
import DashboardMobileBottomNav from "@/modules/dashboard/main/DashboardMobileBottomNav";
import DashboardSidebar from "@/modules/dashboard/main/DashboardSidebar";
import { Metadata } from "next";
import { PropsWithChildren } from "react";
import AuthGuard from "st/provider/AuthGuard";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
const layout = ({ children }: PropsWithChildren) => {
  return (
    <>
      <AuthGuard>
        <div className="flex h-screen overflow-hidden">
          <DashboardSidebar />
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <DashboardHeader />
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto md:p-16x">
              {children}
            </div>
            <div id="dashboard-pinned-footer" className="shrink-0 px-16x" />
            <DashboardMobileBottomNav />
          </div>
        </div>
      </AuthGuard>
    </>
  );
};

export default layout;
