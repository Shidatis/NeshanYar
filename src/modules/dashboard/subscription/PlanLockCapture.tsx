"use client";

import { cn } from "st/utils/utils";
import type { ReactNode } from "react";
import type { PlanFeatureKey } from "./planAccess";
import { useNotifyPlanLock } from "./planLockNotice";

const PlanLockCapture = ({
  locked,
  feature,
  className,
  children,
}: {
  locked?: boolean;
  feature: PlanFeatureKey;
  className?: string;
  children: ReactNode;
}) => {
  const notifyPlanLock = useNotifyPlanLock();

  if (!locked) {
    return className ? <div className={className}>{children}</div> : children;
  }

  return (
    <div
      className={cn("opacity-60", className)}
      onClickCapture={(event) => {
        event.preventDefault();
        event.stopPropagation();
        notifyPlanLock?.(feature);
      }}
    >
      {children}
    </div>
  );
};

export default PlanLockCapture;
