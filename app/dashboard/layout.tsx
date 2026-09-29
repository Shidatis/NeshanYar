import DashboardHeader from "@/modules/dashboard/main/DashboardHeader";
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
        <div className="flex min-h-screen">
          <DashboardSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <DashboardHeader />
            <div className="min-w-0 md:p-16x">{children}</div>
          </div>
        </div>
      </AuthGuard>
    </>
  );
};

export default layout;
