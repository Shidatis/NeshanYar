"use client";

import CommandPaletteHost from "@/modules/dashboard/main/commandPalette/CommandPaletteHost";
import DashboardHeader from "@/modules/dashboard/main/DashboardHeader";
import DashboardMobileBottomNav from "@/modules/dashboard/main/DashboardMobileBottomNav";
import DashboardMobileToolbar from "@/modules/dashboard/main/DashboardMobileToolbar";
import DashboardSidebar from "@/modules/dashboard/main/DashboardSidebar";
import SubscriptionBanner from "@/modules/dashboard/subscription/SubscriptionBanner";
import PwaInstallPrompt from "@/modules/pwa/PwaInstallPrompt";

import { usePathname } from "next/navigation";
import { PropsWithChildren, useEffect } from "react";
import { DashboardMainArea } from "st/components/DashboardChildLayer";
import { AccountingNavConfig } from "st/constants/Sidebar";
import AuthGuard from "st/provider/AuthGuard";

export default function DashboardLayoutClient({
  children,
  accounting = false,
}: PropsWithChildren<{ accounting?: boolean }>) {
  const pathname = usePathname();
  const navItems = accounting ? AccountingNavConfig : undefined;

  const isDesignPage =
    pathname === "/dashboard/design" ||
    pathname.startsWith("/dashboard/design/");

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
        {!isDesignPage && <DashboardSidebar items={navItems} />}

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {!isDesignPage && <DashboardHeader navItems={navItems} />}
          {!isDesignPage && <SubscriptionBanner />}

          {isDesignPage ? (
            <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
          ) : (
            <>
              <DashboardMainArea>
                <DashboardMobileToolbar />
                {children}
              </DashboardMainArea>

              <div id="dashboard-pinned-footer" className="px-16x shrink-0" />

              <DashboardMobileBottomNav items={navItems} />
            </>
          )}
        </div>
      </div>

      <PwaInstallPrompt />
      {!isDesignPage && <CommandPaletteHost />}
    </AuthGuard>
  );
}
