"use client";

import { usePlanAccess } from "./usePlanAccess";
import { useNotifyPlanLock } from "./planLockNotice";
import type { PlanFeatureKey } from "./planAccess";

export const usePlanWrite = (feature: PlanFeatureKey) => {
  const { canOperate, isReady } = usePlanAccess();
  const notifyPlanLock = useNotifyPlanLock();
  const canWrite = canOperate(feature);

  const notifyLocked = () => {
    notifyPlanLock?.(feature);
  };

  const guardWrite = (action?: () => void) => {
    if (!canWrite) {
      notifyLocked();
      return false;
    }
    action?.();
    return true;
  };

  return {
    canWrite,
    isReady,
    planLocked: !canWrite,
    planFeature: feature,
    notifyLocked,
    guardWrite,
  };
};
