"use client";

import { useToast } from "st/hooks/useToast";
import { type PropsWithChildren, useCallback } from "react";
import {
  getPlanLockReason,
  planLockToastMessage,
  type PlanFeatureKey,
} from "./planAccess";
import { PlanLockNoticeContext } from "./planLockNotice";
import { usePlanAccess } from "./usePlanAccess";

const PlanLockNoticeProvider = ({ children }: PropsWithChildren) => {
  const { isReady, subscription } = usePlanAccess();
  const { showToast } = useToast();

  const notifyLocked = useCallback(
    (feature: PlanFeatureKey) => {
      const message = planLockToastMessage(
        getPlanLockReason({ subscription, isReady, feature }),
      );
      if (!message) return;
      showToast({ type: "warning", content: message });
    },
    [isReady, showToast, subscription],
  );

  return (
    <PlanLockNoticeContext.Provider value={notifyLocked}>
      {children}
    </PlanLockNoticeContext.Provider>
  );
};

export default PlanLockNoticeProvider;
