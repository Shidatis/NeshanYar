"use client";

import { useSyncExternalStore } from "react";
import { isCapacitorNative } from "./isCapacitorNative";

function subscribe(): () => void {
  return () => {};
}

function getSnapshot(): boolean {
  return isCapacitorNative();
}

function getServerSnapshot(): boolean {
  return false;
}

/** Client-safe Capacitor detection without setState-in-effect. */
export function useIsCapacitorNative(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
