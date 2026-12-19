"use client";

import { createContext, useContext } from "react";
import type { PlanFeatureKey } from "./planAccess";

export type NotifyPlanLock = (feature: PlanFeatureKey) => void;

export const PlanLockNoticeContext = createContext<NotifyPlanLock | null>(null);

export const useNotifyPlanLock = () => useContext(PlanLockNoticeContext);
