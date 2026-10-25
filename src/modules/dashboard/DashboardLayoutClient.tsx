"use client";

import DashboardHeader from "@/modules/dashboard/main/DashboardHeader";
import DashboardMobileBottomNav from "@/modules/dashboard/main/DashboardMobileBottomNav";
import DashboardMobileToolbar from "@/modules/dashboard/main/DashboardMobileToolbar";
import DashboardSidebar from "@/modules/dashboard/main/DashboardSidebar";
import PwaInstallPrompt from "@/modules/pwa/PwaInstallPrompt";

import { usePathname } from "next/navigation";
import { PropsWithChildren, useEffect } from "react";
import { DashboardMainArea } from "st/components/DashboardChildLayer";
import AuthGuard from "st/provider/AuthGuard";

export default function DashboardLayoutClient({
  children,
}: PropsWithChildren) {
  const pathname = usePathname();

  const isDesignPage =
    pathname === "/dashboard/sketch" ||
    pathname.startsWith("/dashboard/sketch/");

  useEffect(() => {
    if (!isDesignPage) return;
    document.documentElement.classList.add("sketch-no-gutter");
    return () => {
      document.documentElement.classList.remove("sketch-no-gutter");
    };
  }, [isDesignPage]);

  return (
    <AuthGuard>
      <div className="flex h-dvh overflow-hidden pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">

        {!isDesignPage && <DashboardSidebar />}

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">

          {!isDesignPage && <DashboardHeader />}

          {isDesignPage ? (
            <main className="min-h-0 flex-1 overflow-hidden">
              {children}
            </main>
          ) : (
            <>
              <DashboardMainArea>
                <DashboardMobileToolbar />
                {children}
              </DashboardMainArea>

              <div
                id="dashboard-pinned-footer"
                className="shrink-0 px-16x"
              />

              <DashboardMobileBottomNav />
            </>
          )}

        </div>
      </div>

      <PwaInstallPrompt />
    </AuthGuard>
  );
}