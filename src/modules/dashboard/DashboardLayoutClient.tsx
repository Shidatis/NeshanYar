"use client";

import CommandPaletteHost from "@/modules/dashboard/main/commandPalette/CommandPaletteHost";
import DashboardHeader from "@/modules/dashboard/main/DashboardHeader";
import DashboardMobileBottomNav from "@/modules/dashboard/main/DashboardMobileBottomNav";
import DashboardMobileToolbar from "@/modules/dashboard/main/DashboardMobileToolbar";
import DashboardSidebar from "@/modules/dashboard/main/DashboardSidebar";
import { useIsCapacitorNative } from "@/modules/capacitor/useIsCapacitorNative";
import CapacitorLocalNotificationBridge from "@/modules/dashboard/notifications/CapacitorLocalNotificationBridge";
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
  const capacitorNative = useIsCapacitorNative();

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

  // Native shell sizes the WebView between system bars — use h-full (not dvh)
  // and skip CSS safe-area to avoid double gaps at top/bottom.
  const shellClass = capacitorNative
    ? "flex h-full min-h-0 overflow-hidden"
    : "flex h-dvh overflow-hidden pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]";

  return (
    <AuthGuard>
      <div className={shellClass}>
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
      <CapacitorLocalNotificationBridge />
      {!isDesignPage && <CommandPaletteHost />}
    </AuthGuard>
  );
}
