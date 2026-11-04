import AdminHeader from "@/modules/admin/main/AdminHeader";
import AdminMobileToolbar from "@/modules/admin/main/AdminMobileToolbar";
import AdminSidebar from "@/modules/admin/main/AdminSidebar";
import { Metadata } from "next";
import { PropsWithChildren } from "react";
import { DashboardMainArea } from "st/components/DashboardChildLayer";
import AuthGuard from "st/provider/AuthGuard";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const layout = ({ children }: PropsWithChildren) => {
  return (
    // <AuthGuard>
      <div className="flex h-dvh overflow-hidden pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
        <AdminSidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <AdminHeader />
          <DashboardMainArea>
            <AdminMobileToolbar />
            {children}
          </DashboardMainArea>
        </div>
      </div>
    // </AuthGuard>
  );
};

export default layout;
