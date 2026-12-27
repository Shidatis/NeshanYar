"use client";

import { useState, type PropsWithChildren } from "react";
import {
  CHILD_LAYER_SLOT_ID,
  useDashboardChildLayerStore,
} from "st/store/dashboardChildLayer";
import { cn } from "st/utils/utils";
import DashboardChildLayerHost from "./DashboardChildLayerHost";
import { useIsChildLayerMobile } from "./useDashboardChildLayer";
import { usePathname } from "next/navigation";

const DashboardMainArea = ({ children }: PropsWithChildren) => {
  const hasPage = useDashboardChildLayerStore((s) =>
    s.stack.some((entry) => entry.kind !== "action"),
  );
  const isMobile = useIsChildLayerMobile();
  const showMobileLayer = hasPage && isMobile;
  const [slotEl, setSlotEl] = useState<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const isFullBleedChat =
    pathname === "/dashboard/chat" ||
    pathname === "/dashboard/assistant" ||
    pathname === "/dashboard/report-assistant" ||
    pathname.startsWith("/admin/conversations/");

  return (
    <div className="relative min-h-0 min-w-0 flex-1">
      <div
        data-dashboard-scroll
        className={cn(
          "scroll-stable h-full min-h-0 min-w-0 overflow-y-auto",
          isFullBleedChat ? "p-0" : "md:p-16x",
          showMobileLayer && "pointer-events-none invisible",
        )}
        inert={showMobileLayer ? true : undefined}
        aria-hidden={showMobileLayer || undefined}
      >
        {children}
      </div>

      <div
        id={CHILD_LAYER_SLOT_ID}
        data-dashboard-scroll
        ref={setSlotEl}
        className={cn(
          "bg-surface-defaultWhite scroll-stable absolute inset-0 z-10 min-w-0 overflow-y-auto",
          !showMobileLayer && "hidden",
        )}
      />

      <DashboardChildLayerHost slotEl={slotEl} />
    </div>
  );
};

export default DashboardMainArea;
