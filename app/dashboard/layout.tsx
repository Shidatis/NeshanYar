import CommandPaletteHost from "@/modules/dashboard/main/commandPalette/CommandPaletteHost";
import DashboardHeader from "@/modules/dashboard/main/DashboardHeader";
import DashboardMobileBottomNav from "@/modules/dashboard/main/DashboardMobileBottomNav";
import DashboardMobileToolbar from "@/modules/dashboard/main/DashboardMobileToolbar";
import DashboardSidebar from "@/modules/dashboard/main/DashboardSidebar";
import PwaInstallPrompt from "@/modules/pwa/PwaInstallPrompt";
import { Metadata } from "next";
import { PropsWithChildren, Suspense } from "react";
import { DashboardMainArea } from "st/components/DashboardChildLayer";
import AuthGuard from "st/provider/AuthGuard";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const layout = ({ children }: PropsWithChildren) => {
  return (
    <AuthGuard>
      <div className="flex h-dvh overflow-hidden pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
        <DashboardSidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <DashboardHeader />
          <DashboardMainArea>
            <DashboardMobileToolbar />
            <Suspense fallback={null}>{children}</Suspense>
          </DashboardMainArea>
          <div id="dashboard-pinned-footer" className="px-16x shrink-0" />
          <DashboardMobileBottomNav />
        </div>
      </div>
      <PwaInstallPrompt />
      <CommandPaletteHost />
    </AuthGuard>
  );
};

export default layout;
