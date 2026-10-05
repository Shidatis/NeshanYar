"use client";

import { useState, type PropsWithChildren } from "react";
import {
  CHILD_LAYER_SLOT_ID,
  useDashboardChildLayerStore,
} from "st/store/dashboardChildLayer";
import { cn } from "st/utils/utils";
import DashboardChildLayerHost from "./DashboardChildLayerHost";
import { useIsChildLayerMobile } from "./useDashboardChildLayer";

const DashboardMainArea = ({ children }: PropsWithChildren) => {
  // فقط لایه‌های page محتوای اصلی را در موبایل می‌پوشانند
  const hasPage = useDashboardChildLayerStore((s) =>
    s.stack.some((entry) => entry.kind !== "action"),
  );
  const isMobile = useIsChildLayerMobile();
  const showMobileLayer = hasPage && isMobile;
  const [slotEl, setSlotEl] = useState<HTMLDivElement | null>(null);

  return (
    <div className="relative min-h-0 min-w-0 flex-1">
      <div
        className={cn(
          "h-full min-h-0 overflow-y-auto md:p-16x",
          showMobileLayer && "pointer-events-none invisible",
        )}
        inert={showMobileLayer ? true : undefined}
        aria-hidden={showMobileLayer || undefined}
      >
        {children}
      </div>

      <div
        id={CHILD_LAYER_SLOT_ID}
        ref={setSlotEl}
        className={cn(
          "bg-surface-defaultWhite absolute inset-0 z-10 overflow-y-auto",
          !showMobileLayer && "hidden",
        )}
      />

      <DashboardChildLayerHost slotEl={slotEl} />
    </div>
  );
};

export default DashboardMainArea;
